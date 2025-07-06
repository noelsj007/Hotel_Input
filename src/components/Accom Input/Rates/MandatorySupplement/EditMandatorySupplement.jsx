/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from '../../../../AuthMidleware'; 

import { Box, Button, FormControlLabel, Checkbox } from '@mui/material';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { FloatLabel } from 'primereact/floatlabel';
import { InputNumber } from 'primereact/inputnumber';
import { MultiSelect } from 'primereact/multiselect';

import { colors } from '../../../../Const';
import { findClosestDate } from '../../../../Helper';

const EditMandatorySupplement = ({ rowData, form, open, setOpenEditDialog, ratesheet, toast, showToast, refreshData }) => {
    const ratesheetDateFrom = new Date(ratesheet.ValidFrom);
    const ratesheetDateTo = new Date(ratesheet.ValidTo);
    const [markup, setMarkup] = useState(ratesheet.Markup);

    const [loading, setLoading] = useState(false);

    const mandatoryOptions = form?.mandatory_category.options || [];
    const mealOptions = form?.meal_plan.options || [];

    const [selectedCategory, setSelectedCategory] = useState(rowData.MandatoryCategory.MandatoryCategoryId);
    const [selectedDate, setSelectedDate] = useState(new Date(rowData.MandatoryDate));
    const [section, setSections] = useState({ 
            id: rowData.MandatorySuppId, 
            selectedMealPlan: rowData.MealPlan.map(meal => meal.MealPlanId), 
            excludeMeal: rowData.ExcludeMeal, 
            isWeb: rowData.IsWeb, 
            values: { 
                adultClaim: rowData.ClaimAdultRate, 
                teenClaim: rowData.ClaimTeenRate, 
                childClaim: rowData.ClaimChildRate, 
                infantClaim: rowData.ClaimInfantRate, 
                adultCost: rowData.CostAdultRate, 
                teenCost: rowData.CostTeenRate, 
                childCost: rowData.CostChildRate, 
                infantCost: rowData.CostInfantRate
            } 
        });
    const [initialState, setInitialState] = useState({
        selectedCategory,
        selectedDate,
        section: { ...section }
    });
    
    useEffect(() => {
        setInitialState({
            selectedCategory,
            selectedDate,
            section: { ...section }
        });
    }, [rowData, ratesheet, section, selectedCategory, selectedDate]);

    const isUpdateDisabled = () => {
        return (
            selectedCategory === initialState.selectedCategory &&
            selectedDate.getTime() === initialState.selectedDate.getTime() &&
            JSON.stringify(section) === JSON.stringify(initialState.section)
        );
    };

    const handleChangeCategory = (e) => {
        setSelectedCategory(e.value);
        const res = mandatoryOptions.find(event => event.value === e.value);
        if (res.day != null && res.month != null){
            const date = findClosestDate(ratesheetDateFrom, ratesheetDateTo, res.day, res.month);
            setSelectedDate(date);
        }
    }

    const handleChange = (key, value) => {
        setSections(prevSection => {
            const newValues = { ...prevSection.values, [key]: value };
    
            if (key.includes("Claim")) {
                const type = key.replace("Claim", ""); 
                const claim = value || 0;
                const newCost = claim - (claim * (markup / 100)); 
                newValues[`${type}Cost`] = parseFloat(newCost.toFixed(2));
            }
    
            return { ...prevSection, values: newValues };
        });
    };

    const handleMealPlanChange = (value) => {
        setSections(prevSection => ({
            ...prevSection,
            selectedMealPlan: value
        }));
    };

    const handleCheckboxChange = (key, value) => {
        setSections(prevSection => ({
            ...prevSection,
            [key]: value
        }));
    };
    
    const handleUpdate = async () => {
        setLoading(true);
        const requestData = {
            RateSheet: ratesheet.RateSheetId,
            mandatory_category: selectedCategory,
            meal_plan: section.selectedMealPlan,
            exclude_meal: section.excludeMeal,
            is_web: section.isWeb,
            claim_adult_rate: section.values.adultClaim || 0,
            claim_teen_rate: section.values.teenClaim || 0,
            claim_child_rate: section.values.childClaim || 0,
            claim_infant_rate: section.values.infantClaim || 0,
            cost_adult_rate: section.values.adultCost || 0,
            cost_teen_rate: section.values.teenCost || 0,
            cost_child_rate: section.values.childCost || 0,
            cost_infant_rate: section.values.infantCost || 0,
            date_available: selectedDate.toLocaleDateString('en-CA'),
        };

        try {
            const response = await axiosInstance.put(`/accom/MandatorySupplement?MandatorySuppId=${section.id}`, requestData);
            setOpenEditDialog(false); 
            if (response.status === 200){
                refreshData();
                showToast(toast, 'success', 'Success', 'Compulsory supplement update')
            }
            else{
                showToast(toast, 'error', 'Error', response.data)
            }
        } catch (error) {
            console.error("Update failed:", error.response?.data || error.message);
            showToast(toast, 'error', 'Error', error.response?.data || error.message)
        } finally {
            setLoading(false);
        }
    };
    

    return (
        <Dialog header="Compulsory Supplement" visible={open} style={{ width: '80%', height: '50%' }} onHide={() => setOpenEditDialog(false)}>
            <Box sx={{ width: '100%', height:'90%', display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box className="GeneralInfo" sx={{ display: 'flex', gap: 2 }}>
                    <Dropdown 
                        value={selectedCategory} 
                        onChange={(e) => handleChangeCategory(e)} 
                        options={mandatoryOptions} 
                        optionLabel="label" 
                        placeholder="Select Compulsory Category"
                        style={{ flex: 1 }}
                    />
                    <Calendar 
                        value={selectedDate} 
                        onChange={(e) => setSelectedDate(e.value)} 
                        showIcon 
                        dateFormat="yy/mm/dd" 
                        placeholder="Compulsory Supplement Date"
                        minDate={ratesheetDateFrom}
                        maxDate={ratesheetDateTo}
                        style={{ flex: 1 }}
                    />
                    <FloatLabel>
                        <InputNumber
                            id="markup-input"
                            value={markup}
                            onValueChange={(e) => setMarkup(e.value)}
                            mode="decimal"
                            suffix="%"
                            minFractionDigits={2}
                            maxFractionDigits={2}
                        />
                        <label htmlFor="markup-input">Markup</label>
                    </FloatLabel>
                </Box>
                <MultiSelect
                    style={{ width: "100%" }}
                    value={section.selectedMealPlan}
                    onChange={(e) => handleMealPlanChange(e.value)}
                    options={mealOptions}
                    optionLabel="label"
                    placeholder="Select Compulsory Supplement"
                />
                {["Claim", "Cost"].map((type) => (
                    <Box key={type} sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: type === "Cost" ? 1 : 1 }}>
                        {["Adult", "Teen", "Child", "Infant"].map((group) => {
                            const key = `${group.toLowerCase()}${type}`;
                            return (
                                <FloatLabel key={key}>
                                    <InputNumber 
                                        id={`${key}`} 
                                        value={section.values[key]} 
                                        onValueChange={(e) => handleChange(key, e.value)} 
                                        minFractionDigits={2} 
                                    />
                                    <label htmlFor={`${key}`}>{`${group} ${type}`}</label>
                                </FloatLabel>
                            );
                        })}
                    </Box>
                ))}
                <Box>
                    <FormControlLabel
                        control={
                            <Checkbox 
                                checked={section.isWeb} 
                                sx={{ color: colors.primary, '&.Mui-checked': {color: colors.primary,},}}
                                onChange={(e) => handleCheckboxChange('isWeb', e.target.checked)} 
                            />
                        }
                        label="Is Web"
                    />

                    <FormControlLabel
                        control={
                            <Checkbox 
                                checked={section.excludeMeal} 
                                sx={{ color: colors.primary, '&.Mui-checked': {color: colors.primary,},}}
                                onChange={(e) => handleCheckboxChange('excludeMeal', e.target.checked)} 
                            />
                        }
                        label="Exclude Meal"
                    />
                </Box>
            </Box>
            <Box className="action" sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                <Button 
                    variant="contained" 
                    sx={{ backgroundColor: colors.success }} 
                    disabled={isUpdateDisabled() || loading} 
                    onClick={handleUpdate}
                >
                    Update
                </Button>
            </Box>
        </Dialog>
    );
};

export default EditMandatorySupplement;
