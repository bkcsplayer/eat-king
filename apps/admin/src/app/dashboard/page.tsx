'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import CategoryIcon from '@mui/icons-material/Category';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { api } from '@/lib/api';

interface Stats {
  overview: {
    totalUsers: number;
    totalRecipes: number;
    totalCuisines: number;
    totalFavorites: number;
  };
  recentUsers: Array<{ id: string; username: string; createdAt: string }>;
  recentRecipes: Array<{
    id: string;
    name: string;
    cuisine: { name: string; emoji: string };
    user: { username: string };
  }>;
}

const StatCard = ({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography color="text.secondary" variant="body2" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700}>
            {value.toLocaleString()}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 2,
            backgroundColor: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/stats');
        setStats(response.data.data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        setError('无法连接到后端 API，请确保后端服务已启动');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        {error}
        <Typography variant="body2" sx={{ mt: 1 }}>
          请运行以下命令启动后端服务：
          <br />
          <code>cd services/api && npm run dev</code>
        </Typography>
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        欢迎回来，管理员 👋
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        这里是神厨志管理后台的概览数据
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="总用户数"
            value={stats?.overview.totalUsers || 0}
            icon={<PeopleIcon />}
            color="#6366F1"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="总菜谱数"
            value={stats?.overview.totalRecipes || 0}
            icon={<RestaurantMenuIcon />}
            color="#10B981"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="菜系数量"
            value={stats?.overview.totalCuisines || 0}
            icon={<CategoryIcon />}
            color="#F59E0B"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="收藏总数"
            value={stats?.overview.totalFavorites || 0}
            icon={<FavoriteIcon />}
            color="#EF4444"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                最近注册用户
              </Typography>
              {stats?.recentUsers.length === 0 ? (
                <Typography color="text.secondary">暂无数据</Typography>
              ) : (
                stats?.recentUsers.map((user) => (
                  <Box
                    key={user.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      py: 1.5,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 0 },
                    }}
                  >
                    <Typography fontWeight={500}>{user.username}</Typography>
                    <Typography color="text.secondary" variant="body2">
                      {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                最近生成菜谱
              </Typography>
              {stats?.recentRecipes.length === 0 ? (
                <Typography color="text.secondary">暂无数据</Typography>
              ) : (
                stats?.recentRecipes.map((recipe) => (
                  <Box
                    key={recipe.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1.5,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 0 },
                    }}
                  >
                    <Box>
                      <Typography fontWeight={500}>{recipe.name}</Typography>
                      <Typography color="text.secondary" variant="body2">
                        by {recipe.user.username}
                      </Typography>
                    </Box>
                    <Typography>
                      {recipe.cuisine.emoji} {recipe.cuisine.name}
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

