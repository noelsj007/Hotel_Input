/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import axiosInstance from '../../../../AuthMidleware';

import { FormControl, InputLabel, Input, InputAdornment,
    TextField, Button, Box } from '@mui/material';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { MultiSelect } from 'primereact/multiselect';
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from 'primereact/dropdown';

import { colors } from '../../../../Const';
import { de_formatDate } from "../../../../Helper";

export default function EditCancellationPolicy({ rowData, open, fetchCancellationPolicy, ratesheet, onClose, form, showToast, toast }) {
    const [loading, setLoading] = useState(false);

    const RateSheetValidFrom = new Date(ratesheet.ValidFrom);

    const [validFrom, setValidFrom] = useState(null);
    const [validTo, setValidTo] = useState(null);
    const [roomTypes, setRoomTypes] = useState([]);
    const [measure, setMeasure] = useState(null);
    const [numberOfDay, setNumberOfDay] = useState(null);
    const [dayFrom, setDayFrom] = useState(null);
    const [dayTo, setDayTo] = useState(null);
    const [dateFrom, setDateFrom] = useState(null);
    const [dateTo, setDateTo] = useState(null);
    const [value, setValue] = useState(null);
    const [description, setDescription] = useState(null);

    useEffect(() => {
        const roomTypeIds = rowData.RoomTypes.map(rt => rt.RoomTypeId);

        setValidFrom(rowData.ValidFrom ? new Date(rowData.ValidFrom) : null);
        setValidTo(rowData.ValidTo ? new Date(rowData.ValidTo) : null);
        setRoomTypes(roomTypeIds);
        setMeasure(rowData.Measure);
        setDayFrom(rowData.DayFrom);
        setDayTo(rowData.DayTo);
        setDateFrom(rowData.DateFrom ? new Date(rowData.DateFrom) : null);
        setDateTo(rowData.DateTo ? new Date(rowData.DateTo) : null);
        setNumberOfDay(rowData.NumberOfDay);
        setValue(rowData.Value);
        setDescription(rowData.Description);
    }, [rowData]);
    

    const handleSave = async () => {
            setLoading(true);
    
            const cancellationData = {
                "rate_sheet": ratesheet.RateSheetId,
                "roomtype": roomTypes,
                "cancellation_policy": description,
                "valid_from": de_formatDate(validFrom),
                "valid_to": de_formatDate(validTo),
                "measure": measure,
                "days_from": dayFrom,
                "days_to": dayTo,
                "date_from": de_formatDate(dateFrom),
                "date_to": de_formatDate(dateTo),
                "number_of_days": numberOfDay,
                "cancellation_value": value
            }
    
            try {
                const response = await axiosInstance.put(`/accom/CancellationPolicy?CancellationPolicyId=${rowData.CancellationPolicyId}`, cancellationData);
                if (response.status === 200){
                    const controller = new AbortController();
                    await fetchCancellationPolicy(controller);
                    showToast(toast, 'success', 'Success', 'Offer updated')
                    onClose();
                } else {
                    showToast(toast, 'error',  response.data.details);
                }
            } catch (error) {
                console.error("Error:", error.response ? error.response.data : error.message);
                showToast(toast, 'error',  error.response ? error.response.data.details : error.message);
            } finally {
                setLoading(false);
            }
    };


    return (
    <Dialog
        header={"Edit Cancellation Policy: " + rowData.CancellationPolicyId} 
        visible={open} 
        onHide={onClose}
        style={{ width: '70vw' }}
        breakpoints={{ '960px': '90vw', '640px': '95vw' }}
    >
        <Box sx={{display: "flex", flexDirection: "column", gap: 3}}>
            <Box sx={{maxWidth: "20%"}}>
                <FormControl variant="standard">
                    <InputLabel htmlFor="cancellation-value">Value</InputLabel>
                    <Input
                        id="cancellation-value"
                        endAdornment={<InputAdornment position="end">%</InputAdornment>}
                        type="number"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        inputProps={{max: 100}}
                    />
                </FormControl>   
            </Box>
            <Box sx={{display: "flex", flexDirection: "row", gap: 2}}>
                <Calendar 
                    value={validFrom} 
                    onChange={(e) => setValidFrom(e.value)} 
                    showIcon 
                    dateFormat="dd/mm/yy" 
                    placeholder="Valid From"
                    style={{ width: "50%"}}
                    minDate={RateSheetValidFrom}
                />
                <Calendar 
                    value={validTo} 
                    onChange={(e) => setValidTo(e.value)} 
                    showIcon 
                    dateFormat="dd/mm/yy" 
                    placeholder="Valid To"
                    style={{ width: "50%" }}
                    minDate={validFrom}  
                />
            </Box>
            <Box>                            
                <MultiSelect
                    style={{ width: "100%" }}
                    value={roomTypes}
                    filter 
                    onChange={(e) => setRoomTypes(e.value)}
                    options={form.roomtype.options}
                    optionLabel="label"
                    placeholder="Select Room Types"
                />
            </Box>
            <Box sx={{display: "flex", flexDirection: "row", gap:2}}>
                <Dropdown 
                    value={measure} 
                    placeholder="Seleact a Measure"
                    onChange={(e) => setMeasure(e.value)} 
                    options={form.measure.options} 
                    optionLabel="label" 
                    checkmark={true} highlightOnSelect={false} 
                    style={{minWidth: "40%"}}
                />
                {measure === 'DAYSRANGE' && (
                    <>
                    <TextField
                        label="From"
                        type="number"
                        size="small"
                        value={dayFrom}
                        onChange={(e) => setDayFrom(e.target.value)}
                    />
                    <TextField
                        label="To"
                        type="number"
                        size="small"
                        value={dayTo}
                        onChange={(e) => setDayTo(e.target.value)}
                    />
                    </>
                )}
                {measure === 'DATERANGE' && (
                <>
                <Calendar 
                    value={dateFrom} 
                    onChange={(e) => setDateFrom(e.value)} 
                    showIcon 
                    dateFormat="dd/mm/yy" 
                    placeholder="Date From"
                    style={{ width: "50%"}}
                    minDate={RateSheetValidFrom}
                />
                <Calendar 
                    value={dateTo} 
                    onChange={(e) => setDateTo(e.value)} 
                    showIcon 
                    dateFormat="dd/mm/yy" 
                    placeholder="Date To"
                    style={{ width: "50%" }}
                    minDate={validFrom}  
                />
                </>
                )}
                {measure === 'NODAYS' && (
                    <>
                    <TextField
                        label="From"
                        type="number"
                        size="small"
                        value={numberOfDay}
                        onChange={(e) => setNumberOfDay(e.target.value)}
                    />
                    </>
                )}
            </Box>
            <Box>
                <InputTextarea 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    placeholder="Description" 
                    rows={3} 
                    style={{ width: '100%' }}
                />
            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end", width: "100%" }}>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    loading={loading}
                    sx={{ backgroundColor: colors.success }}
                >
                    Save
                </Button>
            </Box>
        </Box>
    </Dialog>
    );
    }