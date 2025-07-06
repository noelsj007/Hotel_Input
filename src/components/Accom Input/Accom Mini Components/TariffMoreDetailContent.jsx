import { Box } from "@mui/material";
import { FloatLabel } from 'primereact/floatlabel';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from "primereact/checkbox";
import { InputTextarea } from "primereact/inputtextarea";

import InputCombinationPax from "./InputCombinationPax";

const TariffMoreDetailContent = ({ currentTariff, form, handleFieldChange, handleCombinationChange }) => {
    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 4 }}>
            <Box sx={{display: "flex", gap:1, alignItems: "center", width: "100%"}}>
                <Box sx={{ width: "25%" }}>
                    <FloatLabel>
                        <Dropdown 
                            options={form?.client_category?.options || []} 
                            optionLabel="label" 
                            checkmark={true} 
                            highlightOnSelect={false} 
                            style={{ width: "100%" }}
                            value={currentTariff?.clientCategory || 1}
                            onChange={(e) => handleFieldChange("clientCategory", e.value)}
                        />
                        <label htmlFor="ClientCategory">Client Category</label>
                    </FloatLabel>
                </Box>
                <Box sx={{ width: "15%" }}>
                    <FloatLabel>
                        <Dropdown 
                            options={form?.tariff_type?.options || []} 
                            optionLabel="label" 
                            checkmark={true} 
                            highlightOnSelect={false} 
                            style={{ width: "100%" }}
                            value={currentTariff?.tariffType || "PAX"}
                            onChange={(e) => handleFieldChange("tariffType", e.value)}
                        />
                        <label htmlFor="TariffType">Tariff Type</label>
                    </FloatLabel>
                </Box>
                <FloatLabel>
                    <InputNumber 
                        minFractionDigits={0} 
                        value={currentTariff?.minimumStay || 1}
                        onValueChange={(e) => handleFieldChange("minimumStay", e.value)}
                    />
                    <label htmlFor="MinimumStay">Minimum Stay</label>
                </FloatLabel>
                <FloatLabel>
                    <InputNumber 
                        minFractionDigits={0} 
                        value={currentTariff?.minimumPax || 0}
                        onValueChange={(e) => handleFieldChange("minimumPax", e.value)}
                    />
                    <label htmlFor="MinimumPax">Minimum Pax</label>
                </FloatLabel>
                <Box>
                    <Checkbox 
                        style={{marginRight: 4}} 
                        inputId="is_web" 
                        checked={currentTariff?.isWeb || false}
                        onChange={(e) => handleFieldChange("isWeb", e.checked)} 
                    />
                    <label htmlFor="is_web">Is Web</label>
                </Box>
            </Box>

            <InputTextarea 
                placeholder="Description" 
                rows={3} 
                cols={95}
                value={currentTariff?.remarks || ""}
                onChange={(e) => handleFieldChange("remarks", e.target.value)}
            />
            
            <InputCombinationPax 
                combinations={currentTariff.combination_pax}
                handleCombinationChange={handleCombinationChange}
            />
        </Box>
    );
};

export default TariffMoreDetailContent;
