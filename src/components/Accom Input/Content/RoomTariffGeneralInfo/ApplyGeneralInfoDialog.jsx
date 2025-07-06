/* eslint-disable react/prop-types */
import { useState, useEffect, useCallback } from "react";
import axiosInstance from '../../../../AuthMidleware';

import { Box, Typography, Button, CircularProgress, Alert, IconButton } from '@mui/material';
import { Dialog } from 'primereact/dialog';
import { TreeSelect } from 'primereact/treeselect';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

import { colors } from "../../../../Const";

const ApplyGeneralInfoDialog = ({ 
  open, 
  onClose, 
  generalInfo, 
  hotelId, 
  showToast, 
  toast,
  onSuccess 
}) => {
  const [selectedRateSheets, setSelectedRateSheets] = useState({});
  const [rateSheetOptions, setRateSheetOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingOptions, setFetchingOptions] = useState(false);
  const [error, setError] = useState("");

  // Transform form options to tree structure
  const transformToTreeNodes = (options) => {
    console.log("Transforming form options:", options);
    
    return options.map((option) => ({
      key: option.value,
      label: option.label,
      selectable: true,
      children: option.detail ? option.detail.map((detail) => ({
        key: `detail-${option.value}-${detail.id}`,
        label: detail.name,
        selectable: false,
      })) : []
    }));
  };

  // Fallback method to fetch rate sheets directly
  const fetchDirectRateSheets = useCallback(async () => {
    const response = await axiosInstance.get("/accom/RateSheet", {
      params: { HotelId: hotelId }
    });
    
    console.log("Direct rate sheets response:", response.data);
    
    if (response.data && response.data.rateSheets) {
      // Transform direct rate sheets to tree structure
      const options = response.data.rateSheets.map((rateSheet) => {
        const rateSheetId = rateSheet.RateSheetId || rateSheet.id_ratesheet;
        const rateSheetFor = rateSheet.RateSheetFor || rateSheet.rate_sheet_for;
        const currency = rateSheet.CurrencyClaim || rateSheet.currency_claim;
        
        let typeLabel;
        if (rateSheetFor === 1) {
          typeLabel = "Specific Market";
        } else if (rateSheetFor === 2) {
          typeLabel = "Specific Agency";
        } else {
          typeLabel = "All Market";
        }

        // Create children based on available data
        const children = [];
        
        // Check for Country array (for Specific Market)
        if (rateSheet.Country && rateSheet.Country.length > 0) {
          rateSheet.Country.forEach(country => {
            children.push({
              key: `country-${rateSheetId}-${country.id_country}`,
              label: country.name,
              selectable: false,
            });
          });
        }
        
        // Check for Agency array (for Specific Agency)
        if (rateSheet.Agency && rateSheet.Agency.length > 0) {
          rateSheet.Agency.forEach(agency => {
            children.push({
              key: `agency-${rateSheetId}-${agency.id_agency}`,
              label: agency.name,
              selectable: false,
            });
          });
        }

        return {
          key: rateSheetId,
          label: `RateSheet: ${rateSheetId} - ${typeLabel} - ${currency}`,
          selectable: true,
          children: children
        };
      });
      
      console.log("Transformed direct options:", options);
      setRateSheetOptions(options);
    }
  }, [hotelId]);

  // Fetch rate sheet options when dialog opens
  const fetchRateSheetOptions = useCallback(async () => {
    setFetchingOptions(true);
    setError("");
    try {
      // Updated endpoint to get the form structure with proper rate sheet details
      const response = await axiosInstance.get("/accom/RoomTariffGeneralInfoForm", {
        params: { HotelId: hotelId }
      });
      
      console.log("Form response:", response.data);
      
      if (response.data && response.data.form && response.data.form.rate_sheet) {
        // Use the form rate_sheet options which have the proper structure
        const rateSheetData = response.data.form.rate_sheet;
        const options = transformToTreeNodes(rateSheetData.options);
        
        console.log("Transformed options:", options);
        setRateSheetOptions(options);
      } else {
        // Fallback: try to get rate sheets from direct endpoint
        console.log("Form structure not found, trying direct rate sheets endpoint");
        await fetchDirectRateSheets();
      }
    } catch (err) {
      console.error("Error fetching form data:", err);
      // Fallback to direct rate sheets endpoint
      try {
        await fetchDirectRateSheets();
      } catch (fallbackErr) {
        console.error("Error fetching rate sheets fallback:", fallbackErr);
        setError("Failed to load rate sheets");
        showToast?.(toast, "error", "Error", "Failed to load rate sheets");
      }
    } finally {
      setFetchingOptions(false);
    }
  }, [hotelId, showToast, toast, fetchDirectRateSheets]);

  useEffect(() => {
    if (open && hotelId) {
      fetchRateSheetOptions();
    }
  }, [open, hotelId, fetchRateSheetOptions]);

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedRateSheets({});
      setError("");
    }
  }, [open]);

  const handleApply = async () => {
    const selectedIds = Object.keys(selectedRateSheets).filter(
      key => selectedRateSheets[key]
    ).map(key => parseInt(key));

    if (selectedIds.length === 0) {
      setError("Please select at least one rate sheet");
      showToast?.(toast, "error", "Validation Error", "Please select at least one rate sheet");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Use the ApplyGeneralInfoOnRates endpoint
      const response = await axiosInstance.get('/accom/ApplyGeneralInfoOnRates', {
        params: {
          RateSheetIds: selectedIds.join(','),
          GeneralInfoId: generalInfo.GeneralInfoId || generalInfo.id_room_info
        }
      });

      console.log("Apply response:", response.data);
      showToast?.(toast, "success", "Success", "General info applied to selected rate sheets successfully");
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Error applying general info:", err);
      const errorMessage = err.response?.data?.error || err.message || "Failed to apply general info";
      setError(errorMessage);
      showToast?.(toast, "error", "Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedCount = Object.keys(selectedRateSheets).filter(key => selectedRateSheets[key]).length;

  return (
    <Dialog 
      header={
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Typography variant="h6">Apply General Info to Rate Sheets</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      }
      visible={open} 
      style={{ width: '70%', minHeight: '500px' }} 
      onHide={onClose}
      closable={false}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {generalInfo && (
          <Box sx={{ mb: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1, border: '1px solid #e0e0e0' }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: colors.primary }}>
              Selected General Info:
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <Typography variant="body2">
                <strong>Occupancy:</strong> {generalInfo.Occupancy?.OccupancyName || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Client Category:</strong> {generalInfo.ClientCategory?.ClientCategoryName || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Tariff Type:</strong> {generalInfo.TariffType || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Min Pax:</strong> {generalInfo.MinPax || generalInfo.minimum_pax_count || 1}
              </Typography>
              <Typography variant="body2">
                <strong>Min Stay:</strong> {generalInfo.MinStay || generalInfo.minimum_stay || 1} night(s)
              </Typography>
            </Box>
          </Box>
        )}

        <Box>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: colors.primary }}>
            Select Rate Sheets: *
          </Typography>
          
          {fetchingOptions ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4, gap: 2 }}>
              <CircularProgress size={24} />
              <Typography>Loading rate sheets...</Typography>
            </Box>
          ) : (
            <>
              <TreeSelect
                value={selectedRateSheets}
                onChange={(e) => setSelectedRateSheets(e.value)}
                options={rateSheetOptions}
                optionLabel="label"
                selectionMode="multiple"
                display="chip"
                placeholder="Select Rate Sheets"
                filter
                metaKeySelection={false}
                style={{ 
                  width: "100%", 
                  minHeight: "60px",
                  border: error && selectedCount === 0 ? `1px solid ${colors.alert}` : ""
                }}
                panelStyle={{ maxHeight: '400px', overflow: 'auto' }}
              />
              
              {rateSheetOptions.length === 0 && !fetchingOptions && (
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                  No rate sheets available for this hotel
                </Typography>
              )}
            </>
          )}
        </Box>

        {selectedCount > 0 && (
          <Box sx={{ mt: 1 }}>
            <Typography variant="body2" sx={{ color: colors.primary, fontWeight: 'bold' }}>
              {selectedCount} rate sheet(s) selected
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3, pt: 2, borderTop: '1px solid #e0e0e0' }}>
          <Button 
            variant="contained"
            onClick={handleApply}
            disabled={loading || fetchingOptions || selectedCount === 0}
            startIcon={loading ? <CircularProgress size={20} /> : <CheckIcon />}
            sx={{ backgroundColor: colors.success }}
          >
            {loading ? 'Applying...' : 'Apply'}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
};

export default ApplyGeneralInfoDialog;