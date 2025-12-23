'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { cuisinesApi } from '@/lib/api';

interface Cuisine {
  id: string;
  name: string;
  emoji: string;
  description: string | null;
  specialty: string | null;
  category: string;
  _count: {
    recipes: number;
  };
}

export default function CuisinesPage() {
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCuisine, setEditingCuisine] = useState<Cuisine | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    emoji: '',
    description: '',
    specialty: '',
    category: 'chinese',
  });

  const fetchCuisines = async () => {
    try {
      setLoading(true);
      const response = await cuisinesApi.list();
      setCuisines(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch cuisines:', err);
      setError('无法加载菜系列表');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCuisines();
  }, []);

  const handleOpenDialog = (cuisine?: Cuisine) => {
    if (cuisine) {
      setEditingCuisine(cuisine);
      setFormData({
        name: cuisine.name,
        emoji: cuisine.emoji,
        description: cuisine.description || '',
        specialty: cuisine.specialty || '',
        category: cuisine.category,
      });
    } else {
      setEditingCuisine(null);
      setFormData({
        name: '',
        emoji: '',
        description: '',
        specialty: '',
        category: 'chinese',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCuisine(null);
  };

  const handleSave = async () => {
    try {
      if (editingCuisine) {
        await cuisinesApi.update(editingCuisine.id, formData);
      } else {
        await cuisinesApi.create(formData);
      }
      handleCloseDialog();
      fetchCuisines();
    } catch (err) {
      console.error('Failed to save cuisine:', err);
      alert('保存失败');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此菜系吗？')) return;
    try {
      await cuisinesApi.delete(id);
      fetchCuisines();
    } catch (err) {
      console.error('Failed to delete cuisine:', err);
      alert('删除失败');
    }
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            菜系管理
          </Typography>
          <Typography color="text.secondary">
            管理中华八大菜系和国际菜系
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          添加菜系
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {cuisines.map((cuisine) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={cuisine.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography fontSize={40}>{cuisine.emoji}</Typography>
                      <Box>
                        <Typography variant="h6" fontWeight={600}>
                          {cuisine.name}
                        </Typography>
                        <Chip
                          label={cuisine.category === 'chinese' ? '中华菜系' : '国际菜系'}
                          size="small"
                          color={cuisine.category === 'chinese' ? 'primary' : 'secondary'}
                        />
                      </Box>
                    </Box>
                    <Box>
                      <IconButton size="small" onClick={() => handleOpenDialog(cuisine)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(cuisine.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  {cuisine.specialty && (
                    <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
                      {cuisine.specialty}
                    </Typography>
                  )}
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    📖 {cuisine._count.recipes} 道菜谱
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* 添加/编辑对话框 */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingCuisine ? '编辑菜系' : '添加菜系'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="菜系名称"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              fullWidth
              label="Emoji 图标"
              value={formData.emoji}
              onChange={(e) => setFormData({ ...formData, emoji: e.target.value })}
              placeholder="如: 🌶️"
            />
            <FormControl fullWidth>
              <InputLabel>分类</InputLabel>
              <Select
                value={formData.category}
                label="分类"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <MenuItem value="chinese">中华菜系</MenuItem>
                <MenuItem value="international">国际菜系</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="特色描述"
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              placeholder="如: 麻辣鲜香，百菜百味"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>取消</Button>
          <Button variant="contained" onClick={handleSave}>
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

