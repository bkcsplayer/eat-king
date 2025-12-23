'use client';

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Divider,
  Alert,
} from '@mui/material';

export default function SettingsPage() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        系统设置
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        配置系统参数和应用设置
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            API 配置
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 500 }}>
            <TextField
              fullWidth
              label="API 基础 URL"
              defaultValue="http://localhost:3001/api"
              helperText="后端 API 服务地址"
            />
            <TextField
              fullWidth
              label="OpenRouter API Key"
              type="password"
              placeholder="sk-or-..."
              helperText="用于 AI 菜谱生成"
            />
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            数据库状态
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            请确保 PostgreSQL 数据库已启动并配置正确
          </Alert>
          <Typography variant="body2" color="text.secondary">
            数据库连接字符串：
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: 'monospace',
              backgroundColor: 'grey.100',
              p: 1,
              borderRadius: 1,
              mt: 1,
            }}
          >
            postgresql://postgres:postgres@localhost:5432/shenchuji
          </Typography>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            快速操作
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button variant="outlined">
              🔄 重置菜系数据
            </Button>
            <Button variant="outlined">
              📊 导出用户数据
            </Button>
            <Button variant="outlined" color="error">
              🗑️ 清空测试数据
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

