import React, { lazy, Suspense  } from "react";     
import { Box, Typography, Collapse, CircularProgress  } from "@mui/material";

import { colors } from "../../../Const";

const LazyTariffMoreDetailContent = lazy(() => import("./TariffMoreDetailContent"));

const TariffMoreDetail = ({ handleMoreOptionsClick, open, form, room, occupancy, handleTariffUpdate, tariffValues }) => {
    const currentTariff = tariffValues.find(tariff => 
        tariff.room === room.value && tariff.occupancy === occupancy.value
    ) || {};

    const handleFieldChange = (key, value) => {
        handleTariffUpdate({
            roomValue: room.value,
            occupancyValue: occupancy.value,
            key,
            value
        });
    };
    
    const handleCombinationChange = (actionType, combination = null, index = null) => {
        handleTariffUpdate({
            roomValue: room.value,
            occupancyValue: occupancy.value,
            actionType,
            combination: combination,
            index
        });
    };
    
    
    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    marginTop: 2,
                    borderBottom: `2px solid ${colors.primary}`,
                    position: 'relative',
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'white',
                        padding: '0 10px',
                        cursor: 'pointer',
                    }}
                    onClick={() => handleMoreOptionsClick(room.value, occupancy.value)} 
                >
                    <Typography variant="body2" color={colors.primary}>
                        More Options
                    </Typography>
                </Box>
            </Box>

            <Collapse in={open}>
                { open && (
                    <Suspense fallback={<Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}><CircularProgress /></Box>}>
                        <LazyTariffMoreDetailContent 
                            currentTariff={currentTariff}
                            form={form}
                            handleFieldChange={handleFieldChange}
                            handleCombinationChange={handleCombinationChange}
                        />
                    </Suspense>
                )}
            </Collapse>
        </Box>
    );
};

export default TariffMoreDetail;