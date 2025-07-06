/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import axiosInstance from '../../../../AuthMidleware'; 

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Paper,
  IconButton,
  FormControl,
  TextField,
} from "@mui/material";
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";

import InputCombinationPax from "../../../Accom Input/Accom Mini Components/InputCombinationPax";

import { colors } from "../../../../Const";


export default function CreateRoomTariffGeneralInfo({
  roomDetail,
  showToast,
  toast,
  onFinish
}) {
  const actualRoomDetail = roomDetail?.roomdetail || roomDetail;
  const roomDetailId = actualRoomDetail?.RoomDetailId;
  const selectedOccupancies = React.useMemo(() => {
    return actualRoomDetail?.Occupancies?.map(o =>
      typeof o === 'object' ? o.OccupancyId : o
    ) || actualRoomDetail?.occupancies || [];
  }, [actualRoomDetail]);
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [formOptions, setFormOptions] = useState({
    occupancyOptions: [],
    clientCategoryOptions: [],
    tariffTypeOptions: []
  });
  
  const [generalInfoEntries, setGeneralInfoEntries] = useState([]);
  
  const [currentForm, setCurrentForm] = useState({
    room_detail: roomDetailId,
    occupancy: "",
    client_category: "1", 
    tariff_type: "UNIT",   
    minimum_pax_count: 1,
    minimum_stay: 1,
    combination_pax: [{
      Adult: 1, 
      Teen: 0,
      Child: 0,
      Infant: 0,
      SharingPax: []
    }]
  });

  const [editingIndex, setEditingIndex] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  
  useEffect(() => {
    if (roomDetailId) {
      setCurrentForm(prev => ({ ...prev, room_detail: roomDetailId }));
    }
  }, [roomDetailId]);

  useEffect(() => {
    const fetchOptions = async () => {
      if (!roomDetailId) {
        setError("Room Detail ID is missing. Please go back to step 2.");
        showToast(toast, 'error', 'Error', 'Room Detail ID is missing. Please go back to step 2.');
        setFetchLoading(false);
        return;
      }
      
      try {
        setFetchLoading(true);
        
        let response = await axiosInstance.get("/accom/RoomTariffGeneralInfoForm", {
          params: { RoomDetailId: roomDetailId }
        });
        
        if (!response.data?.form || !response.data.form.occupancy?.options) {
          response = await axiosInstance.get("/accom/RoomTariffGeneralInfoForm");
        }
        
        if (response.data?.form) {
          const { form } = response.data;
          setFormOptions({
            occupancyOptions: form.occupancy?.options || [],
            clientCategoryOptions: form.client_category?.options || [],
            tariffTypeOptions: form.tariff_type?.options || []
          });
        } else {
          setError("Failed to load form options from server.");
          showToast(toast, 'error', 'Error', 'Failed to load form options from server.');
        }
      } catch (err) {
        try {
          const backupResponse = await axiosInstance.get("/accom/RoomTariffGeneralInfoForm");
          if (backupResponse.data?.form) {
            const { form } = backupResponse.data;
            setFormOptions({
              occupancyOptions: form.occupancy?.options || [],
              clientCategoryOptions: form.client_category?.options || [],
              tariffTypeOptions: form.tariff_type?.options || []
            });
            setError(""); // Clear error if backup succeeds
          } else {
            setError("Failed to load form options. " + (err.message || ""));
            showToast(toast, 'error', 'Error', 'Failed to load form options: ' + (err.message || ""));
          }
        } catch {
          setError("Failed to load form options. " + (err.message || ""));
          showToast(toast, 'error', 'Error', 'Failed to load form options: ' + (err.message || ""));
        }
      } finally {
        setFetchLoading(false);
      }
    };
    
    fetchOptions();
  }, [roomDetailId, showToast, toast]);

  const filteredOccupancyOptions = React.useMemo(() => {
    if (!formOptions.occupancyOptions || !selectedOccupancies || selectedOccupancies.length === 0) {
      return formOptions.occupancyOptions || [];
    }
    
    return formOptions.occupancyOptions.filter(opt => {
      const optValue = parseInt(opt.value, 10);
      return selectedOccupancies.some(id => {
        if (typeof id === 'object' && id !== null) {
          return id.OccupancyId === optValue || id.value === optValue;
        }
        return parseInt(id, 10) === optValue || id === optValue;
      });
    });
  }, [formOptions.occupancyOptions, selectedOccupancies]);
  
  const effectiveOccupancyOptions = filteredOccupancyOptions.length > 0 ? 
    filteredOccupancyOptions : formOptions.occupancyOptions || [];
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentForm(prev => ({ ...prev, [name]: value }));
  };

  const handleDropdownChange = (e, fieldName) => {
    setCurrentForm(prev => ({ ...prev, [fieldName]: e.value }));
  };

  const handleCombination = (action, data, index) => {
    let updatedCombinations = [...currentForm.combination_pax];
    if (action === "ADD") updatedCombinations.push(data);
    else if (action === "UPDATE" && index !== undefined) updatedCombinations[index] = data;
    else if (action === "DELETE" && index !== undefined) updatedCombinations = updatedCombinations.filter((_, i) => i !== index);
    setCurrentForm(prev => ({ ...prev, combination_pax: updatedCombinations }));
  };

  const validateForm = () => {
    if (!roomDetailId) {
      setError("Room Detail ID is missing. Please go back to step 2.");
      showToast(toast, 'error', 'Validation Error', 'Room Detail ID is missing. Please go back to step 2.');
      return false;
    }
    
    if (!currentForm.occupancy) {
      setError("Occupancy is required");
      showToast(toast, 'error', 'Validation Error', 'Occupancy is required');
      return false;
    }
    
    if (currentForm.combination_pax.length === 0) {
      setError("At least one pax combination is required");
      showToast(toast, 'error', 'Validation Error', 'At least one pax combination is required');
      return false;
    }
    
    return true;
  };

  const handleAddGeneralInfo = () => {
    if (!validateForm()) return;
    
    const occupancyLabel = getOptionLabel(formOptions.occupancyOptions, currentForm.occupancy);
    
    setGeneralInfoEntries(prev => [...prev, { ...currentForm }]);
    
    setCurrentForm({
      room_detail: roomDetailId,
      occupancy: "",
      client_category: "1",
      tariff_type: "UNIT",
      minimum_pax_count: 1,
      minimum_stay: 1,
      combination_pax: [{
        Adult: 1,
        Teen: 0,
        Child: 0,
        Infant: 0,
        SharingPax: []
      }]
    });
    
    showToast(toast, 'success', 'Success', `Tariff information for ${occupancyLabel} added to list`);
  };

  const handleEditGeneralInfo = (index) => {
    setCurrentForm({ ...generalInfoEntries[index] });
    setEditingIndex(index);
    setIsEditing(true);
  };

  const handleUpdateGeneralInfo = () => {
    if (!validateForm()) return;
    
    const occupancyLabel = getOptionLabel(formOptions.occupancyOptions, currentForm.occupancy);
    
    setGeneralInfoEntries(prev => {
      const updated = [...prev];
      updated[editingIndex] = { ...currentForm };
      return updated;
    });
    
    setEditingIndex(null);
    setIsEditing(false);
    
    setCurrentForm({
      room_detail: roomDetailId,
      occupancy: "",
      client_category: "1",
      tariff_type: "UNIT",
      minimum_pax_count: 1,
      minimum_stay: 1,
      combination_pax: [{
        Adult: 1,
        Teen: 0,
        Child: 0,
        Infant: 0,
        SharingPax: []
      }]
    });
    
    showToast(toast, 'success', 'Success', `Tariff information for ${occupancyLabel} updated successfully`);
  };

  const confirmRemoveGeneralInfo = (index) => {
    const infoToRemove = generalInfoEntries[index];
    const occupancyLabel = getOptionLabel(formOptions.occupancyOptions, infoToRemove.occupancy);
    const clientCategoryLabel = getOptionLabel(formOptions.clientCategoryOptions, infoToRemove.client_category);

    confirmDialog({
      message: `Are you sure you want to remove tariff information for ${occupancyLabel} (${clientCategoryLabel})? This action cannot be undone.`,
      header: 'Confirm Removal',
      icon: <WarningAmberOutlinedIcon />,
      accept: () => handleRemoveGeneralInfo(index)
    });
  };

  const handleRemoveGeneralInfo = (index) => {
    // Get the info to be removed for better toast messages
    const infoToRemove = generalInfoEntries[index];
    const occupancyLabel = getOptionLabel(formOptions.occupancyOptions, infoToRemove.occupancy);
    const clientCategoryLabel = getOptionLabel(formOptions.clientCategoryOptions, infoToRemove.client_category);
    
    // Show deletion in progress toast
    showToast(toast, 'info', 'Processing', `Removing tariff information for ${occupancyLabel}...`);
    
    setGeneralInfoEntries(prev => prev.filter((_, i) => i !== index));
    
    if (editingIndex === index) {
      setEditingIndex(null);
      setIsEditing(false);
      
      setCurrentForm({
        room_detail: roomDetailId,
        occupancy: "",
        client_category: "1",
        tariff_type: "UNIT",
        minimum_pax_count: 1,
        minimum_stay: 1,
        combination_pax: [{
          Adult: 1,
          Teen: 0,
          Child: 0,
          Infant: 0,
          SharingPax: []
        }]
      });
    }
    
    showToast(toast, 'success', 'Removed', `Tariff information for ${occupancyLabel} (${clientCategoryLabel}) removed successfully`);
  };

  const handleSaveAll = async () => {
    if (generalInfoEntries.length === 0 && !validateForm()) {
      return;
    }
    
    if (currentForm.occupancy && currentForm.combination_pax.length > 0 && !isEditing) {
      setGeneralInfoEntries(prev => [...prev, { ...currentForm }]);
    }
    
    setLoading(true);
    setError("");
    
    try {
      const entriesToSave = [...generalInfoEntries];
      if (currentForm.occupancy && currentForm.combination_pax.length > 0 && !isEditing) {
        entriesToSave.push({ ...currentForm });
      }
      
      if (entriesToSave.length === 0) {
        showToast(toast, 'warn', 'Warning', 'No tariff information to save');
        setLoading(false);
        return;
      }
      
      // Show processing toast
      showToast(toast, 'info', 'Processing', 'Saving tariff information...');
      
      const results = await Promise.all(entriesToSave.map(async (entry) => {
        const payload = {
          room_detail: parseInt(roomDetailId, 10),
          occupancy: parseInt(entry.occupancy, 10),
          client_category: parseInt(entry.client_category, 10),
          tariff_type: entry.tariff_type,
          minimum_pax_count: parseInt(entry.minimum_pax_count, 10),
          minimum_stay: parseInt(entry.minimum_stay, 10),
          combination_pax: entry.combination_pax.map(combo => ({
            Adult: Number(combo.Adult || 0),
            Teen: Number(combo.Teen || 0),
            Child: Number(combo.Child || 0),
            Infant: Number(combo.Infant || 0),
            SharingPax: Array.isArray(combo.SharingPax) ? combo.SharingPax.map(sp => ({
              Adult: Number(sp.Adult || 0),
              Teen: Number(sp.Teen || 0),
              Child: Number(sp.Child || 0),
              Infant: Number(sp.Infant || 0)
            })) : []
          }))
        };
        
        return axiosInstance.post("/accom/RoomTariffGeneralInfo", payload);
      }));
      
      showToast(toast, "success", "Success", `${results.length} Tariff General Info(s) created successfully`);
      if (onFinish) onFinish();
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to create tariff info");
      showToast(toast, 'error', 'Error', err.response?.data?.error || err.message || "Failed to create tariff info");
    } finally {
      setLoading(false);
    }
  };

  const getOptionLabel = (options, value) => {
    const option = options.find(opt => opt.value === value || opt.value === parseInt(value, 10));
    return option ? option.label : value;
  };

  if (fetchLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {error && <Alert severity="error">{error}</Alert>}
      
      {!roomDetailId && (
        <Alert severity="error">
          Room Detail ID is missing. Please go back to step 2.
        </Alert>
      )}
      
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          {isEditing ? "Edit General Info" : "Create General Info"}
        </Typography>
        
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <Box sx={{ flex: "1 1 30%", minWidth: "200px" }}>
              <FormControl fullWidth required>
                <Typography variant="subtitle2" gutterBottom>Occupancy *</Typography>
                <Dropdown
                  value={currentForm.occupancy}
                  options={effectiveOccupancyOptions}
                  onChange={(e) => handleDropdownChange(e, "occupancy")}
                  optionLabel="label"
                  placeholder="Select Occupancy"
                  style={{ width: "100%" }}
                />
                {filteredOccupancyOptions.length === 0 && formOptions.occupancyOptions && formOptions.occupancyOptions.length > 0 && (
                  <Typography variant="caption" color="error">
                    No matching occupancies found. Using all available options instead.
                  </Typography>
                )}
              </FormControl>
            </Box>
            
            <Box sx={{ flex: "1 1 30%", minWidth: "200px" }}>
              <FormControl fullWidth required>
                <Typography variant="subtitle2" gutterBottom>Client Category *</Typography>
                <Dropdown
                  value={currentForm.client_category}
                  options={formOptions.clientCategoryOptions}
                  onChange={(e) => handleDropdownChange(e, "client_category")}
                  optionLabel="label"
                  placeholder="Select Client Category"
                  style={{ width: "100%" }}
                />
              </FormControl>
            </Box>
            
            <Box sx={{ flex: "1 1 30%", minWidth: "200px" }}>
              <FormControl fullWidth required>
                <Typography variant="subtitle2" gutterBottom>Tariff Type *</Typography>
                <Dropdown
                  value={currentForm.tariff_type}
                  options={formOptions.tariffTypeOptions}
                  onChange={(e) => handleDropdownChange(e, "tariff_type")}
                  optionLabel="label"
                  placeholder="Select Tariff Type"
                  style={{ width: "100%" }}
                />
              </FormControl>
            </Box>
          </Box>
          
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <Box sx={{ flex: "1 1 30%", minWidth: "200px" }}>
              <TextField
                fullWidth
                label="Minimum Pax"
                name="minimum_pax"
                type="number"
                value={currentForm.minimum_pax_count}
                onChange={handleChange}
                inputProps={{ min: 1 }}
              />
            </Box>
            <Box sx={{ flex: "1 1 30%", minWidth: "200px" }}>
              <TextField
                fullWidth
                label="Minimum Stay (nights)"
                name="minimum_stay"
                type="number"
                value={currentForm.minimum_stay}
                onChange={handleChange}
                inputProps={{ min: 1 }}
              />
            </Box>
          </Box>
        </Box>
        
        <Box sx={{ mt: 3 }}>
          <InputCombinationPax
            combinations={currentForm.combination_pax}
            handleCombinationChange={handleCombination}
            errorStatus={!currentForm.occupancy}
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
          {isEditing ? (
            <Button
              variant="contained"
              onClick={handleUpdateGeneralInfo}
              startIcon={<SaveIcon />}
              disabled={loading || !currentForm.occupancy || currentForm.combination_pax.length === 0}
              color="primary"
            >
              Update
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleAddGeneralInfo}
              startIcon={<AddIcon />}
              disabled={loading || !currentForm.occupancy || currentForm.combination_pax.length === 0}
              color="primary"
            >
              Add To List
            </Button>
          )}
        </Box>
      </Paper>
      
      {generalInfoEntries.length > 0 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Tariff General Information
            </Typography>
          </Box>
          
          {generalInfoEntries.map((entry, index) => (
            <Box 
              key={index} 
              sx={{ 
                mb: 2, 
                p: 2, 
                border: '1px solid #e0e0e0', 
                borderRadius: 1,
                backgroundColor: '#fff'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  Occupancy: {getOptionLabel(formOptions.occupancyOptions, entry.occupancy)}
                </Typography>
                <Box>
                  <IconButton 
                    color="primary" 
                    onClick={() => handleEditGeneralInfo(index)}
                    disabled={isEditing}
                    size="small"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    color="error" 
                    onClick={() => confirmRemoveGeneralInfo(index)}
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                <Box sx={{ flex: '1 1 30%', minWidth: '200px' }}>
                  <Typography variant="body2">
                    <strong>Client Category:</strong> {getOptionLabel(formOptions.clientCategoryOptions, entry.client_category)}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    <strong>Combinations:</strong>
                  </Typography>
                  <Box component="div" sx={{ pl: 2, fontSize: '0.875rem' }}>
                    {entry.combination_pax.map((combo, idx) => (
                      <Typography key={idx} variant="body2">
                        Combination {idx + 1} (Adult: {combo.Adult}, Teen: {combo.Teen}, Children: {combo.Child}, Infant: {combo.Infant})
                      </Typography>
                    ))}
                  </Box>
                </Box>
                
                <Box sx={{ flex: '1 1 30%', minWidth: '200px' }}>
                  <Typography variant="body2">
                    <strong>Tariff Type:</strong> {getOptionLabel(formOptions.tariffTypeOptions, entry.tariff_type)}
                  </Typography>
                </Box>
                
                <Box sx={{ flex: '1 1 30%', minWidth: '200px' }}>
                  <Typography variant="body2">
                    <strong>Min Pax:</strong> {entry.minimum_pax_count}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Min Stay:</strong> {entry.minimum_stay} night(s)
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Paper>
      )}
      
      {/* Final save button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
        <Button
          variant="contained"
          onClick={handleSaveAll}
          disabled={loading || !roomDetailId || (generalInfoEntries.length === 0 && (!currentForm.occupancy || currentForm.combination_pax.length === 0))}
          sx={{ backgroundColor: colors.success }}
        >
          {loading ? <CircularProgress size={24} /> : "Save & Finish"}
        </Button>
      </Box>
      
      <ConfirmDialog />
    </Box>
  );
}