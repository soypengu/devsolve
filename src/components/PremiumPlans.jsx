import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, IconButton } from '@mui/material';
import { Close, Check } from '@mui/icons-material';

const PremiumPlans = ({ open, onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);

  const plans = [
    {
      name: 'Plan Gratuito',
      price: '0',
      features: [
        'Acceso a ejercicios básicos',
        'Participación en el foro',
        'Seguimiento de progreso básico',
        'Asistente AI básico'
      ]
    },
    {
      name: 'Plan Premium',
      price: '3',
      features: [
        'Todos los ejercicios y misiones',
        'Certificaciones oficiales',
        'Estadísticas avanzadas',
        'Asistente AI avanzado',
        'Contenido exclusivo',
        'Soporte prioritario'
      ]
    }
  ];

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        style: {
          backgroundColor: 'var(--surface)',
          borderRadius: '1rem'
        }
      }}
    >
      <DialogTitle className="flex justify-between items-center border-b" style={{ borderColor: 'var(--surface-container)' }}>
        <Typography variant="h5" style={{ color: 'var(--text-on-surface)' }} className="font-bold">
          Planes de Suscripción
        </Typography>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent className="py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plans.map((plan) => (
            <Box
              key={plan.name}
              className={`p-6 rounded-xl border-2 transition-all cursor-pointer ${
                selectedPlan?.name === plan.name ? 'border-primary' : 'border-surface-container'
              }`}
              style={{
                backgroundColor: 'var(--surface-container)',
                borderColor: selectedPlan?.name === plan.name ? 'var(--primary)' : 'var(--surface-container)'
              }}
              onClick={() => handlePlanSelect(plan)}
            >
              <Typography
                variant="h6"
                className="mb-2 font-bold"
                style={{ color: 'var(--text-on-surface)' }}
              >
                {plan.name}
              </Typography>

              <Typography
                variant="h4"
                className="mb-4 font-bold"
                style={{ color: 'var(--primary)' }}
              >
                ${plan.price}
                <span className="text-sm ml-1" style={{ color: 'var(--text-secondary)' }}>
                  /mes
                </span>
              </Typography>

              <div className="space-y-3">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Check
                      fontSize="small"
                      style={{ color: 'var(--primary)' }}
                    />
                    <Typography style={{ color: 'var(--text-secondary)' }}>
                      {feature}
                    </Typography>
                  </div>
                ))}
              </div>
            </Box>
          ))}
        </div>
      </DialogContent>

      <DialogActions className="p-4 border-t" style={{ borderColor: 'var(--surface-container)' }}>
        <Button onClick={onClose} variant="outlined" style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={!selectedPlan}
          style={{
            backgroundColor: selectedPlan ? 'var(--primary)' : undefined,
            color: selectedPlan ? 'white' : undefined
          }}
        >
          {selectedPlan?.name === 'Plan Premium' ? 'Suscribirse' : 'Continuar con Plan Gratuito'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PremiumPlans;