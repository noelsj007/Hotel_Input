/* eslint-disable react/prop-types */
import { useRef, useCallback } from "react";
import { Box, Chip, Typography } from "@mui/material";
import { Menu } from 'primereact/menu';
import { colors } from "../../../../Const";

const RatesDisplay = ({ rates }) => {
  const menuRef = useRef(null);

  const toggleMenu = useCallback((event) => {
    event.stopPropagation();
    if (menuRef.current) {
      menuRef.current.toggle(event);
    }
  }, []);

  if (!rates || rates.length <= 1) {
    return null; // No need to show anything if there's only one rate
  }

  const formatRate = (rate) => parseFloat(rate || 0).toFixed(2);

  // Show additional rates (excluding the first one)
  const additionalRates = rates.slice(1);

  const menuItems = additionalRates.map((rate, index) => ({
    label: (
      <Box sx={{ 
        padding: '16px 20px', 
        borderBottom: index < additionalRates.length - 1 ? '1px solid #e5e5e5' : 'none',
        '&:hover': {
          backgroundColor: '#f8f9fa'
        }
      }}>
        <Typography variant="subtitle2" sx={{ 
          fontWeight: 'bold', 
          mb: 2, 
          color: colors.primary,
          fontSize: '0.9em'
        }}>
          Order {rate.SharingOrder}
        </Typography>
        <Box sx={{ 
          display: 'flex', 
          gap: 3, 
          fontSize: '0.85em',
          color: '#555',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <span style={{ fontWeight: '500' }}>Adult Claim:</span>
            <span style={{ fontWeight: 'bold', color: '#333' }}>{formatRate(rate.ClaimAdultRate)}</span>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <span style={{ fontWeight: '500' }}>Teen Claim:</span>
            <span style={{ fontWeight: 'bold', color: '#333' }}>{formatRate(rate.ClaimTeenRate)}</span>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <span style={{ fontWeight: '500' }}>Child Claim:</span>
            <span style={{ fontWeight: 'bold', color: '#333' }}>{formatRate(rate.ClaimChildRate)}</span>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <span style={{ fontWeight: '500' }}>Infant Claim:</span>
            <span style={{ fontWeight: 'bold', color: '#333' }}>{formatRate(rate.ClaimInfantRate)}</span>
          </Box>
        </Box>
      </Box>
    ),
    command: () => {}
  }));

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <Chip
        label={`+${additionalRates.length}`}
        size="small"
        clickable
        onClick={toggleMenu}
        sx={{
          backgroundColor: colors.primary,
          color: '#fff',
          fontSize: '0.75em',
          height: '24px',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: colors.primary,
            opacity: 0.8
          },
          '& .MuiChip-label': {
            px: 1
          }
        }}
      />
      
      <Menu
        ref={menuRef}
        model={menuItems}
        popup
        style={{ 
          minWidth: '550px',
          maxWidth: '600px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
          border: '1px solid #d0d0d0',
          borderRadius: '12px',
          overflow: 'hidden'
        }}
      />
    </Box>
  );
};

export default RatesDisplay;