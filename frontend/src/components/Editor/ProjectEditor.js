import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  Toolbar,
  Divider,
} from '@mui/material';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid as ThreeGrid } from '@react-three/drei';
import api from '../../config/api';

function ProjectEditor() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await api.get(`/api/projects/${projectId}`);
      if (response.data.success) {
        setProject(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch project:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Project not found</Typography>
      </Container>
    );
  }

  return (
    <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex' }}>
      {/* Left Toolbar */}
      <Paper
        sx={{
          width: 250,
          p: 2,
          borderRadius: 0,
        }}
      >
        <Typography variant="h6" gutterBottom>
          Tools
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Draw Line
        </Button>
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Draw Circle
        </Button>
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Draw Rectangle
        </Button>
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Draw Polygon
        </Button>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2" gutterBottom>
          Transform
        </Typography>
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Move
        </Button>
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Rotate
        </Button>
        <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
          Scale
        </Button>
      </Paper>

      {/* Main Canvas */}
      <Box sx={{ flex: 1, position: 'relative' }}>
        <Paper
          sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            p: 2,
            zIndex: 1,
          }}
        >
          <Typography variant="h6">{project.name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {project.description}
          </Typography>
        </Paper>

        <Canvas
          camera={{ position: [10, 10, 10], fov: 50 }}
          style={{ background: '#f0f0f0' }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />

          {/* Grid */}
          <ThreeGrid args={[20, 20]} cellSize={1} cellColor="#6f6f6f" sectionColor="#9d4b4b" />

          {/* Sample geometry */}
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="orange" />
          </mesh>

          <OrbitControls />
        </Canvas>
      </Box>

      {/* Right Properties Panel */}
      <Paper
        sx={{
          width: 250,
          p: 2,
          borderRadius: 0,
        }}
      >
        <Typography variant="h6" gutterBottom>
          Properties
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="subtitle2" gutterBottom>
          Project Info
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Files: {project.files?.length || 0}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Status: {project.status}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Units: {project.metadata?.units || 'mm'}
        </Typography>
      </Paper>
    </Box>
  );
}

export default ProjectEditor;
