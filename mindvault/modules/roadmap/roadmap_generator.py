"""
Roadmap Generator Module for MindVault

This module generates personalized learning roadmaps based on a student's skills and goals.
"""
from typing import Dict, List, Optional
import json
import os
from datetime import datetime, timedelta
from mindvault.modules.integrations.youtube_client import search_videos

class RoadmapGenerator:
    """
    Generates personalized learning roadmaps based on student's skills and goals.
    """
    
    # Curated learning resources (in a real app, this would be in a database)
    RESOURCE_DB = {
        "data_scientist": {
            "prerequisites": ["python", "statistics", "linear algebra"],
            "resources": [
                {"type": "course", "name": "Python for Data Science", "duration_weeks": 4, "difficulty": "beginner"},
                {"type": "course", "name": "Statistics Fundamentals", "duration_weeks": 6, "difficulty": "beginner"},
                {"type": "project", "name": "Exploratory Data Analysis Project", "duration_weeks": 3, "difficulty": "intermediate"},
                {"type": "course", "name": "Machine Learning Specialization", "duration_weeks": 12, "difficulty": "intermediate"},
                {"type": "project", "name": "End-to-End ML Project", "duration_weeks": 6, "difficulty": "advanced"}
            ]
        },
        "software_engineer": {
            "prerequisites": ["programming fundamentals", "algorithms", "data structures"],
            "resources": [
                {"type": "course", "name": "Introduction to Programming", "duration_weeks": 6, "difficulty": "beginner"},
                {"type": "course", "name": "Data Structures and Algorithms", "duration_weeks": 8, "difficulty": "intermediate"},
                {"type": "project", "name": "Build a Web Application", "duration_weeks": 4, "difficulty": "intermediate"},
                {"type": "course", "name": "System Design Principles", "duration_weeks": 6, "difficulty": "advanced"},
                {"type": "project", "name": "Open Source Contribution", "duration_weeks": 8, "difficulty": "advanced"}
            ]
        },
        "cybersecurity_analyst": {
            "prerequisites": ["networking", "operating systems", "programming basics"],
            "resources": [
                {"type": "course", "name": "Networking Fundamentals", "duration_weeks": 5, "difficulty": "beginner"},
                {"type": "course", "name": "Introduction to Cybersecurity", "duration_weeks": 4, "difficulty": "beginner"},
                {"type": "project", "name": "Security Lab Setup", "duration_weeks": 2, "difficulty": "intermediate"},
                {"type": "course", "name": "Ethical Hacking", "duration_weeks": 8, "difficulty": "intermediate"},
                {"type": "certification", "name": "CompTIA Security+", "duration_weeks": 10, "difficulty": "advanced"}
            ]
        }
    }
    
    def __init__(self, db_path: Optional[str] = None):
        """Initialize the RoadmapGenerator with an optional path to a custom resource database."""
        if db_path and os.path.exists(db_path):
            with open(db_path, 'r', encoding='utf-8') as f:
                self.resource_db = json.load(f)
        else:
            self.resource_db = self.RESOURCE_DB
    
    def generate_roadmap(self, goal: str, current_skills: List[str], start_date: Optional[str] = None) -> Dict:
        """
        Generate a personalized learning roadmap.
        
        Args:
            goal: The student's career goal (e.g., 'data_scientist')
            current_skills: List of skills the student already has
            start_date: Optional start date in 'YYYY-MM-DD' format (default: today)
            
        Returns:
            Dictionary containing the generated roadmap
        """
        if goal not in self.resource_db:
            return {"error": f"No roadmap available for goal: {goal}"}
        
        # Set start date to today if not provided
        start_date = datetime.strptime(start_date, '%Y-%m-%d') if start_date else datetime.now()
        current_date = start_date
        
        # Get the resources for the goal
        goal_resources = self.resource_db[goal]
        roadmap = {
            "goal": goal,
            "start_date": start_date.strftime('%Y-%m-%d'),
            "generated_on": datetime.now().strftime('%Y-%m-%d'),
            "phases": []
        }
        
        # Add a preparation phase for missing prerequisites
        missing_prereqs = [p for p in goal_resources["prerequisites"] 
                          if p.lower() not in [s.lower() for s in current_skills]]
        
        if missing_prereqs:
            phase = {
                "name": "Prerequisites",
                "description": "Build foundational knowledge",
                "start_date": current_date.strftime('%Y-%m-%d'),
                "resources": []
            }
            
            for prereq in missing_prereqs:
                resource = {
                    "type": "course",
                    "name": f"{prereq.title()} Fundamentals",
                    "duration_weeks": 4,  # Default duration
                    "status": "pending"
                }
                phase["resources"].append(resource)
                
                # Update end date (4 weeks per prerequisite)
                current_date += timedelta(weeks=4)
                
            phase["end_date"] = (current_date - timedelta(days=1)).strftime('%Y-%m-%d')
            roadmap["phases"].append(phase)
        
        # Add the main learning path phases
        for i, resource in enumerate(goal_resources["resources"], 1):
            phase = {
                "name": f"Phase {i}: {resource['name']}",
                "description": f"{resource['type'].title()}: {resource['name']}",
                "start_date": current_date.strftime('%Y-%m-%d'),
                "resources": [{
                    "type": resource["type"],
                    "name": resource["name"],
                    "duration_weeks": resource["duration_weeks"],
                    "difficulty": resource["difficulty"],
                    "status": "pending",
                    # dynamic links will be attached below
                }]
            }
            
            # Update end date
            end_date = current_date + timedelta(weeks=resource["duration_weeks"])
            phase["end_date"] = (end_date - timedelta(days=1)).strftime('%Y-%m-%d')
            
            # Try to enrich with YouTube links (safe fallback to empty list)
            try:
                query = f"{goal.replace('_', ' ')} {resource['name']} course"
                links = search_videos(query, max_results=3)
                if links:
                    # attach to the single resource in this phase
                    phase["resources"][0]["links"] = links
            except Exception:
                # ignore enrichment failures silently
                pass

            roadmap["phases"].append(phase)
            current_date = end_date
        
        # Add the final end date to the roadmap
        roadmap["end_date"] = (current_date - timedelta(days=1)).strftime('%Y-%m-%d')
        roadmap["total_duration_weeks"] = ((current_date - start_date).days // 7) + 1
        
        return roadmap

# Example usage
if __name__ == "__main__":
    generator = RoadmapGenerator()
    
    # Example: Generate a roadmap for an aspiring data scientist with some Python knowledge
    roadmap = generator.generate_roadmap(
        goal="data_scientist",
        current_skills=["python", "statistics"],
        start_date="2025-01-01"
    )
    
    import pprint
    pprint.pprint(roadmap)
