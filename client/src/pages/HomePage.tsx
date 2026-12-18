import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import { useDebounce } from '../hooks/useDebounce';
import { ProductModal } from '../components/ProductModal';
import {
  Container, Typography, Box, Button, TextField, 
  Select, MenuItem, InputLabel, FormControl, 
  Card, CardContent, Grid, CircularProgress, Alert, Chip
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  description: string | null;
}

export const HomePage = () => {
  const auth = useContext(AuthContext);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  
  // Состояния для модального окна
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (sortBy) params.append('sortBy', sortBy);

      const res = await api.get(`/products?${params.toString()}`);
      setProducts(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка при загрузке товаров');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Обработчики действий 

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSave = async (productData: any) => {
    try {
      if (editingProduct) {
        // Обновляем
        await api.patch(`/products/${editingProduct.id}`, productData);
      } else {
        // Создаем
        await api.post('/products', productData);
      }
      fetchProducts(); // Обновляем список после сохранения
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Ошибка сохранения');
    }
  };

  const handleDelete = async (id: string) => {
    // Диалоговое окно подтверждения
    if (!window.confirm('Вы уверены, что хотите удалить этот товар?')) return;
    
    try {
      await api.delete(`/products/${id}`);
      fetchProducts(); // Обновляем список без перезагрузки страницы
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка удаления');
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, mb: 4, alignItems: 'center' }}>
        <Typography variant="h4">Мой склад</Typography>
        <Button variant="outlined" color="error" onClick={auth?.logout}>
          Выйти ({auth?.user?.email})
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Поиск по названию или категории" variant="outlined" size="small"
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ flexGrow: 1, minWidth: '250px' }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Сортировка</InputLabel>
          <Select value={sortBy} label="Сортировка" onChange={(e: SelectChangeEvent) => setSortBy(e.target.value)}>
            <MenuItem value="createdAt">Сначала новые</MenuItem>
            <MenuItem value="name">По названию (А-Я)</MenuItem>
            <MenuItem value="price">По цене (дешевые)</MenuItem>
            <MenuItem value="price_desc">По цене (дорогие)</MenuItem>
          </Select>
        </FormControl>
        <Button variant="contained" color="primary" onClick={handleOpenCreate}>
          Добавить товар
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>
      ) : (
        <>
          {products.length === 0 && !error && (
            <Typography variant="h6" color="text.secondary" sx={{ mt: 5, textAlign: 'center' }}>
              Ничего не найдено (добавьте первый товар)
            </Typography>
          )}
          
          <Grid container spacing={3}>
            {products.map((product) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={product.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom>{product.name}</Typography>
                    <Chip label={product.category} size="small" color="primary" variant="outlined" sx={{ mb: 2 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {product.description || 'Нет описания'}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 'auto' }}>
                      <Typography variant="h6" color="primary">{product.price} ₽</Typography>
                      <Typography variant="body1">Кол-во: <b>{product.quantity}</b></Typography>
                    </Box>
                  </CardContent>
                  
                  <Box sx={{ display: 'flex', borderTop: '1px solid #eee' }}>
                    <Button size="small" sx={{ flex: 1 }} onClick={() => handleOpenEdit(product)}>
                      Изменить
                    </Button>
                    <Button size="small" color="error" sx={{ flex: 1 }} onClick={() => handleDelete(product.id)}>
                      Удалить
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Модальное окно */}
      <ProductModal 
        open={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onSave={handleSave}
        initialData={editingProduct}
      />
    </Container>
  );
};