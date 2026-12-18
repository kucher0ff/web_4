// src/components/ProductModal.tsx
import { useState, useEffect } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  TextField, Button, Box 
} from '@mui/material';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  description: string | null;
}

interface ProductModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (productData: any) => Promise<void>;
  initialData?: Product | null;
}

export const ProductModal = ({ open, onClose, onSave, initialData }: ProductModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  // Если передали данные для редактирования, заполняем форму
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        category: initialData.category,
        price: String(initialData.price),
        quantity: String(initialData.quantity),
        description: initialData.description || '',
      });
    } else {
      // Если создаем новый, очищаем форму
      setFormData({ name: '', category: '', price: '', quantity: '', description: '' });
    }
  }, [initialData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave({
        ...formData,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
      });
      onClose(); // Закрываем окно при успехе
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{initialData ? 'Редактировать товар' : 'Добавить товар'}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Название" name="name" required fullWidth
              value={formData.name} onChange={handleChange}
            />
            <TextField
              label="Категория" name="category" required fullWidth
              value={formData.category} onChange={handleChange}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Цена (₽)" name="price" type="number" required fullWidth
                value={formData.price} onChange={handleChange}
              />
              <TextField
                label="Количество" name="quantity" type="number" required fullWidth
                value={formData.quantity} onChange={handleChange}
              />
            </Box>
            <TextField
              label="Описание" name="description" multiline rows={3} fullWidth
              value={formData.description} onChange={handleChange}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>Отмена</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};