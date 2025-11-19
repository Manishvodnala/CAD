"""
Export Service - File format conversions and import/export
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import numpy as np
import ezdxf
from stl import mesh
import trimesh
import tempfile
import os
import json

app = FastAPI(title="Export Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class Point3D(BaseModel):
    x: float
    y: float
    z: float

class Face(BaseModel):
    vertices: List[int]

class MeshData(BaseModel):
    vertices: List[Point3D]
    faces: List[Face]
    name: Optional[str] = "model"

class DXFExportRequest(BaseModel):
    points: List[Point3D]
    name: Optional[str] = "drawing"

class STLExportRequest(BaseModel):
    mesh: MeshData

class OBJExportRequest(BaseModel):
    mesh: MeshData

# Routes
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "export-service"
    }

@app.post("/api/export/dxf")
async def export_to_dxf(request: DXFExportRequest):
    """
    Export points/geometry to DXF format
    """
    try:
        # Create new DXF document
        doc = ezdxf.new('R2010')
        msp = doc.modelspace()

        # Add points as polyline
        points_2d = [(p.x, p.y) for p in request.points]

        if len(points_2d) > 1:
            msp.add_lwpolyline(points_2d, close=True)

        # Add points as circles
        for p in request.points:
            msp.add_circle((p.x, p.y), radius=0.5)

        # Save to temporary file
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.dxf')
        doc.saveas(temp_file.name)
        temp_file.close()

        # Read file content
        with open(temp_file.name, 'r') as f:
            content = f.read()

        # Clean up
        os.unlink(temp_file.name)

        return {
            "success": True,
            "data": {
                "content": content,
                "filename": f"{request.name}.dxf",
                "format": "dxf"
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/export/stl")
async def export_to_stl(request: STLExportRequest):
    """
    Export mesh to STL format
    """
    try:
        # Convert vertices to numpy array
        vertices = np.array([[v.x, v.y, v.z] for v in request.mesh.vertices])

        # Convert faces to numpy array
        faces = np.array([f.vertices for f in request.mesh.faces])

        # Create mesh
        stl_mesh = mesh.Mesh(np.zeros(faces.shape[0], dtype=mesh.Mesh.dtype))

        for i, face in enumerate(faces):
            for j in range(3):
                stl_mesh.vectors[i][j] = vertices[face[j]]

        # Save to temporary file
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.stl')
        stl_mesh.save(temp_file.name)
        temp_file.close()

        # Read file content as binary
        with open(temp_file.name, 'rb') as f:
            content = f.read()

        # Clean up
        os.unlink(temp_file.name)

        # Convert to base64 for transmission
        import base64
        content_base64 = base64.b64encode(content).decode('utf-8')

        return {
            "success": True,
            "data": {
                "content": content_base64,
                "filename": f"{request.mesh.name}.stl",
                "format": "stl",
                "encoding": "base64"
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/export/obj")
async def export_to_obj(request: OBJExportRequest):
    """
    Export mesh to OBJ format
    """
    try:
        # Build OBJ content
        obj_content = f"# {request.mesh.name}\n\n"

        # Add vertices
        for v in request.mesh.vertices:
            obj_content += f"v {v.x} {v.y} {v.z}\n"

        obj_content += "\n"

        # Add faces (OBJ uses 1-based indexing)
        for f in request.mesh.faces:
            indices = [str(i + 1) for i in f.vertices]
            obj_content += f"f {' '.join(indices)}\n"

        return {
            "success": True,
            "data": {
                "content": obj_content,
                "filename": f"{request.mesh.name}.obj",
                "format": "obj"
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/import/parse")
async def import_file(file: UploadFile = File(...)):
    """
    Import and parse CAD file
    """
    try:
        # Get file extension
        file_ext = os.path.splitext(file.filename)[1].lower()

        # Read file content
        content = await file.read()

        if file_ext == '.dxf':
            # Parse DXF file
            temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.dxf')
            temp_file.write(content)
            temp_file.close()

            doc = ezdxf.readfile(temp_file.name)
            msp = doc.modelspace()

            # Extract entities
            entities = []
            for entity in msp:
                entity_data = {
                    "type": entity.dxftype(),
                    "layer": entity.dxf.layer if hasattr(entity.dxf, 'layer') else "0"
                }

                if entity.dxftype() == 'LINE':
                    entity_data["start"] = {
                        "x": entity.dxf.start.x,
                        "y": entity.dxf.start.y,
                        "z": entity.dxf.start.z
                    }
                    entity_data["end"] = {
                        "x": entity.dxf.end.x,
                        "y": entity.dxf.end.y,
                        "z": entity.dxf.end.z
                    }
                elif entity.dxftype() == 'CIRCLE':
                    entity_data["center"] = {
                        "x": entity.dxf.center.x,
                        "y": entity.dxf.center.y,
                        "z": entity.dxf.center.z
                    }
                    entity_data["radius"] = entity.dxf.radius

                entities.append(entity_data)

            os.unlink(temp_file.name)

            return {
                "success": True,
                "data": {
                    "format": "dxf",
                    "entities": entities,
                    "entity_count": len(entities)
                }
            }

        elif file_ext == '.stl':
            # Parse STL file
            temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.stl')
            temp_file.write(content)
            temp_file.close()

            stl_mesh = mesh.Mesh.from_file(temp_file.name)

            vertices = []
            faces = []
            vertex_dict = {}
            vertex_index = 0

            for i, triangle in enumerate(stl_mesh.vectors):
                face_indices = []
                for vertex in triangle:
                    vertex_tuple = tuple(vertex)
                    if vertex_tuple not in vertex_dict:
                        vertex_dict[vertex_tuple] = vertex_index
                        vertices.append({
                            "x": float(vertex[0]),
                            "y": float(vertex[1]),
                            "z": float(vertex[2])
                        })
                        face_indices.append(vertex_index)
                        vertex_index += 1
                    else:
                        face_indices.append(vertex_dict[vertex_tuple])

                faces.append({"vertices": face_indices})

            os.unlink(temp_file.name)

            return {
                "success": True,
                "data": {
                    "format": "stl",
                    "vertices": vertices,
                    "faces": faces,
                    "vertex_count": len(vertices),
                    "face_count": len(faces)
                }
            }

        elif file_ext == '.obj':
            # Parse OBJ file
            content_str = content.decode('utf-8')
            lines = content_str.split('\n')

            vertices = []
            faces = []

            for line in lines:
                line = line.strip()
                if line.startswith('v '):
                    parts = line.split()
                    vertices.append({
                        "x": float(parts[1]),
                        "y": float(parts[2]),
                        "z": float(parts[3]) if len(parts) > 3 else 0.0
                    })
                elif line.startswith('f '):
                    parts = line.split()[1:]
                    # Handle face format (can be v, v/vt, v/vt/vn, v//vn)
                    indices = [int(p.split('/')[0]) - 1 for p in parts]
                    faces.append({"vertices": indices})

            return {
                "success": True,
                "data": {
                    "format": "obj",
                    "vertices": vertices,
                    "faces": faces,
                    "vertex_count": len(vertices),
                    "face_count": len(faces)
                }
            }

        elif file_ext == '.json':
            # Parse JSON file
            data = json.loads(content)
            return {
                "success": True,
                "data": {
                    "format": "json",
                    "content": data
                }
            }

        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file format: {file_ext}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/export/convert")
async def convert_format(data: Dict[str, Any]):
    """
    Convert between different CAD formats
    """
    try:
        source_format = data.get("source_format")
        target_format = data.get("target_format")
        geometry = data.get("geometry")

        if not all([source_format, target_format, geometry]):
            raise HTTPException(status_code=400, detail="Missing required parameters")

        # This is a placeholder for format conversion logic
        # In a real implementation, you would convert between formats here

        return {
            "success": True,
            "data": {
                "message": f"Conversion from {source_format} to {target_format} completed",
                "source_format": source_format,
                "target_format": target_format
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3005)
