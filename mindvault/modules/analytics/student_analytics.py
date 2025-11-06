"""
Student Analytics Module for MindVault

This module provides analytics and insights about student progress, skills, and achievements.
"""
from typing import Dict, List, Tuple, Optional
from datetime import datetime, timedelta
from collections import defaultdict
import sqlite3
import json

class StudentAnalytics:
    """
    Provides analytics and insights about student progress, skills, and achievements.
    """
    
    def __init__(self, db_path: str):
        """
        Initialize the StudentAnalytics with a path to the SQLite database.
        
        Args:
            db_path: Path to the SQLite database file
        """
        self.db_path = db_path
    
    def _get_db_connection(self):
        """Create and return a database connection."""
        return sqlite3.connect(self.db_path)
    
    def get_skill_distribution(self) -> Dict[str, int]:
        """
        Get the distribution of skills across all students.
        
        Returns:
            Dictionary with skill names as keys and count of students as values
        """
        with self._get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                SELECT skill, COUNT(DISTINCT student) as count
                FROM skills
                GROUP BY skill
                ORDER BY count DESC
                """
            )
            return {row[0]: row[1] for row in cursor.fetchall()}
    
    def get_student_skills_over_time(self, student_id: str) -> Dict[str, List[str]]:
        """
        Get the evolution of a student's skills over time.
        
        Args:
            student_id: The ID of the student
            
        Returns:
            Dictionary with skill names as keys and lists of timestamps as values
        """
        with self._get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                SELECT skill, last_seen_at
                FROM skills
                WHERE student = ?
                ORDER BY last_seen_at
                """,
                (student_id,),
            )
            
            skills_timeline = {}
            for skill, added_at in cursor.fetchall():
                if skill not in skills_timeline:
                    skills_timeline[skill] = []
                skills_timeline[skill].append(added_at)
            
            return skills_timeline
    
    def get_achievements_summary(self, student_id: Optional[str] = None) -> Dict:
        """
        Get a summary of achievements for a specific student or all students.
        
        Args:
            student_id: Optional student ID to filter by
            
        Returns:
            Dictionary with achievement statistics
        """
        with self._get_db_connection() as conn:
            cursor = conn.cursor()
            
            query = (
                "SELECT COUNT(*) as total_certificates, "
                "COUNT(DISTINCT student) as unique_students, "
                "AVG(verified) as avg_verified, "
                "SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) as verified_count "
                "FROM certificates"
            )
            
            params = ()
            if student_id:
                query += " WHERE student = ?"
                params = (student_id,)
            
            cursor.execute(query, params)
            row = cursor.fetchone()
            
            return {
                "total_certificates": row[0],
                "unique_students": row[1],
                "avg_authenticity": round(row[2] or 0, 2) if row[2] is not None else 0,
                "verified_count": row[3],
                "review_needed_count": 0,
                "likely_fake_count": 0,
            }
    
    def get_authenticity_ratio(self, student_id: Optional[str] = None) -> Dict[str, float]:
        """
        Calculate the ratio of authentic to inauthentic certificates.
        
        Args:
            student_id: Optional student ID to filter by
            
        Returns:
            Dictionary with authenticity ratios
        """
        with self._get_db_connection() as conn:
            cursor = conn.cursor()
            
            query = "SELECT verified, COUNT(*) as count FROM certificates"
            
            params = ()
            if student_id:
                query += " WHERE student = ?"
                params = (student_id,)
                
            query += " GROUP BY verified"
            
            cursor.execute(query, params)
            results = {row[0]: row[1] for row in cursor.fetchall()}
            
            total = sum(results.values())
            if total == 0:
                return {"authentic_ratio": 0.0, "unverified_ratio": 0.0, "fake_ratio": 0.0}
            
            return {
                "authentic_ratio": results.get(1, 0) / total,
                "unverified_ratio": results.get(0, 0) / total,
                "fake_ratio": 0.0,
            }
    
    def get_skill_gaps(self, student_id: str, goal: str) -> Dict:
        """
        Identify skill gaps for a student based on their goal.
        
        Args:
            student_id: The ID of the student
            goal: The student's career goal
            
        Returns:
            Dictionary with skill gap analysis
        """
        # In a real implementation, this would compare against a skills database
        # For now, we'll return a mock response
        return {
            "student_id": student_id,
            "goal": goal,
            "missing_skills": ["machine learning", "deep learning", "data visualization"],
            "strengths": ["python", "statistics", "data analysis"]
        }
    
    def generate_portfolio_data(self, student_id: str) -> Dict:
        """
        Generate portfolio data for a student.
        
        Args:
            student_id: The ID of the student
            
        Returns:
            Dictionary with portfolio data
        """
        with self._get_db_connection() as conn:
            cursor = conn.cursor()
            
            # Get student info
            # optional students table may not exist; return minimal info
            try:
                cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
                student_row = cursor.fetchone()
                student = dict(zip([d[0] for d in cursor.description], student_row)) if student_row else {}
            except Exception:
                student = {"id": student_id}
            
            # Get certificates
            try:
                cursor.execute("SELECT * FROM certificates WHERE student = ?", (student_id,))
                colnames = [d[0] for d in cursor.description]
                certificates = [dict(zip(colnames, row)) for row in cursor.fetchall()]
            except Exception:
                certificates = []
            
            # Get skills
            cursor.execute("SELECT skill FROM skills WHERE student = ?", (student_id,))
            skills = [row[0] for row in cursor.fetchall()]
            
            # Get goal
            cursor.execute("SELECT goal FROM goals WHERE student = ?", (student_id,))
            goal_row = cursor.fetchone()
            goal = goal_row[0] if goal_row else None
            
            # Get analytics
            achievements = self.get_achievements_summary(student_id)
            authenticity = self.get_authenticity_ratio(student_id)
            
            return {
                "student": student,
                "goal": goal,
                "skills": skills,
                "certificates": certificates,
                "achievements": achievements,
                "authenticity": authenticity,
                "generated_on": datetime.now().isoformat(),
                "portfolio_id": f"portfolio_{student_id}_{int(datetime.now().timestamp())}"
            }

# Example usage
if __name__ == "__main__":
    # Initialize with the path to your SQLite database
    analytics = StudentAnalytics("mindvault.db")
    
    # Example: Get skill distribution
    print("Skill Distribution:")
    print(analytics.get_skill_distribution())
    
    # Example: Get student skills over time
    print("\nStudent Skills Over Time:")
    print(analytics.get_student_skills_over_time("student123"))
    
    # Example: Get achievements summary
    print("\nAchievements Summary:")
    print(analytics.get_achievements_summary("student123"))
    
    # Example: Generate portfolio data
    print("\nPortfolio Data:")
    print(analytics.generate_portfolio_data("student123"))
