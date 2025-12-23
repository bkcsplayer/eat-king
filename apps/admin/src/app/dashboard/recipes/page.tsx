'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  CircularProgress,
  Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { recipesApi } from '@/lib/api';

interface Recipe {
  id: string;
  name: string;
  description: string | null;
  difficulty: string | null;
  cookingTime: string | null;
  createdAt: string;
  cuisine: {
    id: string;
    name: string;
    emoji: string;
  };
  user: {
    id: string;
    username: string;
  };
  _count: {
    favorites: number;
  };
}

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const response = await recipesApi.list(page + 1, rowsPerPage);
      setRecipes(response.data.data);
      setTotal(response.data.pagination.total);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setError('无法加载菜谱列表');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [page, rowsPerPage]);

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此菜谱吗？')) return;
    try {
      await recipesApi.delete(id);
      fetchRecipes();
    } catch (err) {
      console.error('Failed to delete recipe:', err);
      alert('删除失败');
    }
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        菜谱管理
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        查看和管理所有 AI 生成的菜谱
      </Typography>

      <Card>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>菜谱名称</TableCell>
                    <TableCell>菜系</TableCell>
                    <TableCell>创建者</TableCell>
                    <TableCell align="center">难度</TableCell>
                    <TableCell align="center">烹饪时间</TableCell>
                    <TableCell align="center">收藏数</TableCell>
                    <TableCell>创建时间</TableCell>
                    <TableCell align="right">操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recipes.map((recipe) => (
                    <TableRow key={recipe.id} hover>
                      <TableCell>
                        <Typography fontWeight={500}>{recipe.name}</Typography>
                      </TableCell>
                      <TableCell>
                        {recipe.cuisine.emoji} {recipe.cuisine.name}
                      </TableCell>
                      <TableCell>{recipe.user.username}</TableCell>
                      <TableCell align="center">{recipe.difficulty || '-'}</TableCell>
                      <TableCell align="center">{recipe.cookingTime || '-'}</TableCell>
                      <TableCell align="center">{recipe._count.favorites}</TableCell>
                      <TableCell>
                        {new Date(recipe.createdAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="primary">
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(recipe.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {recipes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Typography color="text.secondary" sx={{ py: 4 }}>
                          暂无菜谱数据
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={total}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="每页显示"
            />
          </>
        )}
      </Card>
    </Box>
  );
}

