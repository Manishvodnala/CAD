"""
Geometry Service - Geometric calculations and operations
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import numpy as np
from shapely.geometry import Point, Polygon, LineString
from shapely import affinity
import math

app = FastAPI(title="Geometry Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class Vector3D(BaseModel):
    x: float
    y: float
    z: float

class Point2D(BaseModel):
    x: float
    y: float

class TransformRequest(BaseModel):
    points: List[Vector3D]
    operation: str  # translate, rotate, scale
    params: Dict[str, Any]

class BooleanRequest(BaseModel):
    polygon1: List[Point2D]
    polygon2: List[Point2D]
    operation: str  # union, intersection, difference

class DistanceRequest(BaseModel):
    point1: Vector3D
    point2: Vector3D

class IntersectionRequest(BaseModel):
    line1_start: Vector3D
    line1_end: Vector3D
    line2_start: Vector3D
    line2_end: Vector3D

# Helper functions
def vector3d_to_array(v: Vector3D) -> np.ndarray:
    return np.array([v.x, v.y, v.z])

def array_to_vector3d(arr: np.ndarray) -> Vector3D:
    return Vector3D(x=float(arr[0]), y=float(arr[1]), z=float(arr[2]))

def point2d_to_tuple(p: Point2D) -> tuple:
    return (p.x, p.y)

# Routes
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "geometry-service"
    }

@app.post("/api/geometry/calculate")
async def calculate_geometry(data: Dict[str, Any]):
    """
    Generic geometry calculation endpoint
    """
    try:
        operation = data.get("operation")
        params = data.get("params", {})

        if operation == "area":
            # Calculate polygon area
            points = params.get("points", [])
            if len(points) < 3:
                raise HTTPException(status_code=400, detail="At least 3 points required for area calculation")

            polygon_points = [(p["x"], p["y"]) for p in points]
            polygon = Polygon(polygon_points)
            area = polygon.area

            return {
                "success": True,
                "data": {
                    "area": area,
                    "perimeter": polygon.length
                }
            }

        elif operation == "centroid":
            # Calculate centroid
            points = params.get("points", [])
            if len(points) < 3:
                raise HTTPException(status_code=400, detail="At least 3 points required")

            polygon_points = [(p["x"], p["y"]) for p in points]
            polygon = Polygon(polygon_points)
            centroid = polygon.centroid

            return {
                "success": True,
                "data": {
                    "x": centroid.x,
                    "y": centroid.y
                }
            }

        else:
            raise HTTPException(status_code=400, detail=f"Unknown operation: {operation}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/geometry/transform")
async def transform_geometry(request: TransformRequest):
    """
    Apply geometric transformations
    """
    try:
        points = [vector3d_to_array(p) for p in request.points]
        points_array = np.array(points)

        if request.operation == "translate":
            # Translation
            offset = np.array([
                request.params.get("x", 0),
                request.params.get("y", 0),
                request.params.get("z", 0)
            ])
            transformed = points_array + offset

        elif request.operation == "scale":
            # Scaling
            scale = np.array([
                request.params.get("x", 1),
                request.params.get("y", 1),
                request.params.get("z", 1)
            ])
            transformed = points_array * scale

        elif request.operation == "rotate":
            # Rotation (simplified - rotate around Z axis)
            angle = request.params.get("angle", 0)
            angle_rad = math.radians(angle)

            rotation_matrix = np.array([
                [math.cos(angle_rad), -math.sin(angle_rad), 0],
                [math.sin(angle_rad), math.cos(angle_rad), 0],
                [0, 0, 1]
            ])

            transformed = np.dot(points_array, rotation_matrix.T)

        else:
            raise HTTPException(status_code=400, detail=f"Unknown operation: {request.operation}")

        result_points = [array_to_vector3d(p) for p in transformed]

        return {
            "success": True,
            "data": {
                "points": result_points
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/geometry/boolean")
async def boolean_operation(request: BooleanRequest):
    """
    Perform boolean operations on polygons
    """
    try:
        # Convert to shapely polygons
        poly1_points = [point2d_to_tuple(p) for p in request.polygon1]
        poly2_points = [point2d_to_tuple(p) for p in request.polygon2]

        poly1 = Polygon(poly1_points)
        poly2 = Polygon(poly2_points)

        if request.operation == "union":
            result = poly1.union(poly2)
        elif request.operation == "intersection":
            result = poly1.intersection(poly2)
        elif request.operation == "difference":
            result = poly1.difference(poly2)
        else:
            raise HTTPException(status_code=400, detail=f"Unknown operation: {request.operation}")

        # Convert result back to points
        if result.is_empty:
            return {
                "success": True,
                "data": {
                    "points": []
                }
            }

        coords = list(result.exterior.coords)
        result_points = [{"x": x, "y": y} for x, y in coords]

        return {
            "success": True,
            "data": {
                "points": result_points,
                "area": result.area
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/geometry/distance")
async def calculate_distance(request: DistanceRequest):
    """
    Calculate distance between two points
    """
    try:
        p1 = vector3d_to_array(request.point1)
        p2 = vector3d_to_array(request.point2)

        distance = np.linalg.norm(p2 - p1)

        return {
            "success": True,
            "data": {
                "distance": float(distance)
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/geometry/intersection")
async def line_intersection(request: IntersectionRequest):
    """
    Calculate intersection of two lines
    """
    try:
        line1 = LineString([
            (request.line1_start.x, request.line1_start.y),
            (request.line1_end.x, request.line1_end.y)
        ])

        line2 = LineString([
            (request.line2_start.x, request.line2_start.y),
            (request.line2_end.x, request.line2_end.y)
        ])

        intersection = line1.intersection(line2)

        if intersection.is_empty:
            return {
                "success": True,
                "data": {
                    "intersects": False
                }
            }

        if isinstance(intersection, Point):
            return {
                "success": True,
                "data": {
                    "intersects": True,
                    "point": {
                        "x": intersection.x,
                        "y": intersection.y
                    }
                }
            }

        return {
            "success": True,
            "data": {
                "intersects": True,
                "type": str(type(intersection))
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3003)
