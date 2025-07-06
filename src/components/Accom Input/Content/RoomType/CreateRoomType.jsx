/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import axiosInstance from '../../../../AuthMidleware'; 

import {
  Box, FormControlLabel, Checkbox, Button, Typography, CircularProgress, Alert
} from '@mui/material';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { MultiSelect } from 'primereact/multiselect';

import { colors } from '../../../../Const';

export default function CreateRoomType({
  hotelId,
  setRoomType,
  fetchRoomTypes,
  showToast,
  toast,
  onNext
}) {
  const today = new Date();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  
  // Form options state
  const [formLoading, setFormLoading] = useState(true);
  const [options, setOptions] = useState({ roomCategories: [], tags: [] });

  const [form, setForm] = useState({
    room_name: "",
    room_category: "",
    description: "",
    dimension: "",
    max_pax: "",
    valid_from: null,
    valid_to: null,
    tag: [],
    is_web: true,
    is_villa: false
  });

  // Fetch form options (room categories, tags)
  useEffect(() => {
    if (!hotelId) return setFormLoading(false);
    setFormLoading(true);
    axiosInstance.get(`/accom/RoomTypeForm?hotel_id=${hotelId}`)
      .then(({ data }) => {
        setOptions({
          roomCategories: data.form?.room_category?.options ?? [],
          tags: data.form?.tag?.options ?? []
        });
      })
      .catch(() => {
        setError('Failed to load form data');
        showToast?.(toast, 'error', 'Error', 'Failed to load form data');
      })
      .finally(() => setFormLoading(false));
  }, [hotelId, showToast, toast]);

  // Generic field update handler
  const onField = (name, value) => {
    setForm(prev => ({ ...prev, [name]: value }));
    setFormErrors(e => ({ ...e, [name]: undefined }));
  };

  // Validation
  const validate = () => {
    const err = {};
    if (!form.room_name.trim()) err.room_name = "Room name is required";
    if (!form.room_category) err.room_category = "Room category is required";
    if (!form.valid_from || !form.valid_to) err.dates = "Valid from and to are required";
    setFormErrors(err);
    if (Object.keys(err).length) {
      showToast?.(toast, 'error', 'Validation Error', Object.values(err)[0]);
      return false;
    }
    return true;
  };

  // Save handler
  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        hotel_id: hotelId,
        room_name: form.room_name,
        room_category_id: parseInt(form.room_category, 10),
        description: form.description,
        dimension: form.dimension ? parseFloat(form.dimension) : 0,
        max_pax: parseInt(form.max_pax, 10) || 0,
        valid_from: form.valid_from?.toISOString().split("T")[0],
        valid_to: form.valid_to?.toISOString().split("T")[0],
        is_web: form.is_web,
        is_villa: form.is_villa,
        tag: form.tag
      };
      
      const response = await axiosInstance.post('/accom/RoomType', payload);
      
      if (response.status === 201 || response.status === 200) {
        const newRoomType = response.data.room_type || response.data.roomtype;
        showToast?.(toast, 'success', 'Success', `Room Type "${form.room_name}" created successfully`);
        setRoomType(newRoomType);
        fetchRoomTypes();
        onNext();
      } else {
        throw new Error("Unexpected response status: " + response.status);
      }
    } catch (e) {
      const msg = e.response?.data?.error || e.message || "Failed to create room type";
      setError(msg);
      showToast?.(toast, 'error', 'Error', msg);
    }
    setLoading(false);
  };

  if (formLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
      {!hotelId && (
        <Alert severity="warning"><b>Warning:</b> Hotel ID is missing. Submit will fail.</Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        {/* Room Name */}
        <Box mb={2}>
          <label htmlFor="room_name"><b>Room Name *</b></label>
          <InputText 
            id="room_name" 
            value={form.room_name || ""} 
            onChange={e => onField('room_name', e.target.value)} 
            style={{ width: "100%" }} 
            className={formErrors.room_name && "p-invalid"} 
          />
          {formErrors.room_name && <small className="p-error">{formErrors.room_name}</small>}
        </Box>
        
        {/* Room Category */}
        <Box mb={2}>
          <label htmlFor="room_category"><b>Room Category *</b></label>
          <Dropdown 
            id="room_category" 
            value={form.room_category || ""} 
            options={options.roomCategories} 
            onChange={e => onField('room_category', e.value)} 
            optionLabel="label" 
            optionValue="value" 
            style={{ width: "100%" }} 
            className={formErrors.room_category && "p-invalid"} 
            placeholder="Select Room Category" 
          />
          {formErrors.room_category && <small className="p-error">{formErrors.room_category}</small>}
        </Box>
        
        {/* Description */}
        <Box mb={2} sx={{ gridColumn: '1 / -1' }}>
          <label htmlFor="description"><b>Description</b></label>
          <InputTextarea 
            id="description" 
            value={form.description || ""} 
            onChange={e => onField('description', e.target.value)} 
            rows={3} 
            style={{ width: "100%" }} 
          />
        </Box>
        
        {/* Dimension */}
        <Box mb={2}>
          <label htmlFor="dimension"><b>Dimension</b></label>
          <InputText 
            id="dimension" 
            value={form.dimension || ""} 
            onChange={e => onField('dimension', e.target.value)} 
            style={{ width: "100%" }} 
          />
        </Box>
        
        {/* Max Pax */}
        <Box mb={2}>
          <label htmlFor="max_pax"><b>Max Pax</b></label>
          <InputText 
            id="max_pax" 
            type="number" 
            value={form.max_pax || ""} 
            onChange={e => onField('max_pax', e.target.value)} 
            style={{ width: "100%" }} 
            className={formErrors.max_pax && "p-invalid"} 
          />
          {formErrors.max_pax && <small className="p-error">{formErrors.max_pax}</small>}
        </Box>
        
        {/* Dates */}
        <Box mb={2}>
          <label htmlFor="valid_from"><b>Valid From *</b></label>
          <Calendar 
            id="valid_from" 
            value={form.valid_from} 
            onChange={e => onField('valid_from', e.value)} 
            dateFormat="dd/mm/yy" 
            showIcon 
            minDate={today} 
            style={{ width: "100%" }} 
            className={formErrors.dates && "p-invalid"} 
          />
        </Box>
        <Box mb={2}>
          <label htmlFor="valid_to"><b>Valid To *</b></label>
          <Calendar 
            id="valid_to" 
            value={form.valid_to} 
            onChange={e => onField('valid_to', e.value)} 
            dateFormat="dd/mm/yy" 
            showIcon 
            minDate={form.valid_from || today} 
            style={{ width: "100%" }} 
            className={formErrors.dates && "p-invalid"} 
          />
          {formErrors.dates && <small className="p-error">{formErrors.dates}</small>}
        </Box>
        
        {/* Tags */}
        <Box mb={2} sx={{ gridColumn: '1 / -1' }}>
          <label htmlFor="tags"><b>Select Tags</b></label>
          <MultiSelect 
            id="tags" 
            value={form.tag || []} 
            options={options.tags} 
            onChange={e => onField('tag', e.value)} 
            optionLabel="label" 
            optionValue="value" 
            placeholder="Select Tags" 
            maxSelectedLabels={3} 
            style={{ width: "100%" }} 
            showSelectAll 
            selectAllLabel="Select All" 
            className={formErrors.tag && "p-invalid"} 
          />
          {formErrors.tag && <small className="p-error">{formErrors.tag}</small>}
        </Box>
        
        {/* Checkboxes */}
        <Box mb={2} sx={{ gridColumn: '1 / -1' }}>
          <Box sx={{ display: "flex", gap: 2 }}>
            <FormControlLabel 
              control={<Checkbox checked={form.is_web} onChange={e => onField('is_web', e.target.checked)} />} 
              label="Is Web" 
            />
            <FormControlLabel 
              control={<Checkbox checked={form.is_villa} onChange={e => onField('is_villa', e.target.checked)} />} 
              label="Is Villa" 
            />
          </Box>
        </Box>
      </Box>

      {/* Footer with button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading || !hotelId}
          sx={{ backgroundColor: colors.success }}
        >
          {loading ? <CircularProgress size={24} /> : "Save & Next"}
        </Button>
      </Box>
    </Box>
  );
}