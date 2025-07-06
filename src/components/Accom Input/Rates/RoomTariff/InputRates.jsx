/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo } from "react";    

import { Box, Typography, IconButton, Tooltip } from "@mui/material";
import { Accordion, AccordionTab } from "primereact/accordion";
import { FloatLabel } from 'primereact/floatlabel';
import { InputNumber } from 'primereact/inputnumber';
import DeleteIcon from '@mui/icons-material/Delete';

import InputTariff from "../../Accom Mini Components/InputTariff";
import TariffMoreDetail from "../../Accom Mini Components/TariffMoreDetail";

const InputRates = ({ selectedRooms, form, ratesheet, tariffValues, setTariffValues, generalInfo, localRoomOptions, setLocalRoomOptions }) => {
    const [openSections, setOpenSections] = useState({});
    const [markup, setMarkup] = useState(ratesheet.Markup);

    const selectedRoomDetails = useMemo(() => (
        localRoomOptions.filter(room => selectedRooms.includes(room.value))
    ), [localRoomOptions, selectedRooms]);

    const matchedRoomConfigs = useMemo(() => (
        selectedRoomDetails.flatMap(selectedRoom => {
            return selectedRoom.options.map(opt => {
                const matchedInfo = generalInfo.find(info =>
                    info.RoomDetail.RoomDetailId === selectedRoom.value &&
                    info.Occupancy.OccupancyId === opt.value
                );

                return matchedInfo ? {
                    roomId: selectedRoom.value,
                    roomLabel: selectedRoom.label,
                    occupancyId: opt.value,
                    occupancyLabel: opt.label,
                    config: matchedInfo
                } : null;
            }).filter(Boolean);
        })
    ), [selectedRoomDetails, generalInfo]);

    const createTariff = (roomValue, occupancyValue, config = null) => ({
        room: roomValue,
        occupancy: occupancyValue,
        adultClaim: null,
        teenClaim: null,
        childClaim: null,
        infantClaim: null,
        adultCost: null,
        teenCost: null,
        childCost: null,
        infantCost: null,
        minimumStay: config?.MinStay || 1,
        clientCategory: config?.ClientCategory?.ClientCategoryId || 1,
        tariffType: config?.TariffType || "PAX",
        minimumPax: config?.MinPax || null,
        remarks: null,
        isWeb: true,
        combination_pax: config?.Combinations || [],
    });

    useEffect(() => {
        if (tariffValues.length > 0) return;

        const initialTariffValues = [];

        selectedRoomDetails.forEach(room => {
            room.options.forEach(occupancy => {
                const matchedConfig = matchedRoomConfigs.find(config =>
                    config.roomId === room.value && config.occupancyId === occupancy.value
                );
                initialTariffValues.push(createTariff(room.value, occupancy.value, matchedConfig?.config));
            });
        });

        setTariffValues(initialTariffValues);
    }, [selectedRoomDetails, matchedRoomConfigs, setTariffValues, tariffValues.length]);

    useEffect(() => {
        setTariffValues(prevValues =>
            prevValues.map(tariff => {
                const updateCost = (claim) => claim ? claim - (claim * (markup || 0) / 100) : null;

                return {
                    ...tariff,
                    adultCost: updateCost(tariff.adultClaim),
                    teenCost: updateCost(tariff.teenClaim),
                    childCost: updateCost(tariff.childClaim),
                    infantCost: updateCost(tariff.infantClaim),
                };
            })
        );
    }, [markup, setTariffValues]);

    const handleTariffUpdate = ({
        roomValue,
        occupancyValue,
        key = null,
        value = null,
        markup = null,
        combination = {},
        actionType = null,
        index = null
    }) => {
        setTariffValues(prevValues => {
            const updatedValues = [...prevValues];

            let existingTariff = updatedValues.find(
                tariff => tariff.room === roomValue && tariff.occupancy === occupancyValue
            );

            if (!existingTariff) {
                const config = matchedRoomConfigs.find(cfg =>
                    cfg.roomId === roomValue && cfg.occupancyId === occupancyValue
                )?.config;
                existingTariff = createTariff(roomValue, occupancyValue, config);
                updatedValues.push(existingTariff);
            }

            let updatedCombinations = [...(existingTariff.combination_pax || [])];

            if (actionType) {
                switch (actionType) {
                    case "ADD":
                        updatedCombinations = [combination, ...updatedCombinations];
                        break;
                    case "DELETE":
                        if (index >= 0 && index < updatedCombinations.length) {
                            updatedCombinations.splice(index, 1);
                        }
                        break;
                    case "UPDATE":
                        if (index >= 0 && index < updatedCombinations.length) {
                            updatedCombinations[index] = combination;
                        }
                        break;
                    default:
                        break;
                }
            }

            const calculateCost = (claimValue) => claimValue - (claimValue * (markup || 0) / 100);

            const updatedTariff = {
                ...existingTariff,
                ...(key ? { [key]: value } : {}),
                combination_pax: updatedCombinations
            };

            if (key && key.includes("Claim")) {
                const group = key.split("Claim")[0];
                const costKey = `${group}Cost`;
                const claimValue = updatedTariff[key];
                updatedTariff[costKey] = calculateCost(claimValue);
            }

            return updatedValues.map(tariff =>
                tariff.room === roomValue && tariff.occupancy === occupancyValue
                    ? updatedTariff
                    : tariff
            );
        });
    };

    const handleMoreOptionsClick = (roomValue, occupancyValue) => {
        setOpenSections(prev => ({
            ...prev,
            [`${roomValue}-${occupancyValue}`]: !prev[`${roomValue}-${occupancyValue}`]
        }));
    };

    const handleDeleteOccupancy = (roomValue, occupancyValue) => {
        setLocalRoomOptions(prev =>
            prev.map(room => {
                if (room.value === roomValue) {
                    return {
                        ...room,
                        options: room.options.filter(opt => opt.value !== occupancyValue)
                    };
                }
                return room;
            })
        );

        setTariffValues(prev =>
            prev.filter(tariff => !(tariff.room === roomValue && tariff.occupancy === occupancyValue))
        );
    };

    if (!form?.room_detail?.options) return null;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                <Accordion multiple>
                    {selectedRoomDetails.map((room) => (
                        <AccordionTab key={room.value} header={room.label}>
                            {room.options?.length > 0 ? (
                                <Accordion multiple>
                                    {room.options.map((occupancy) => (
                                        <AccordionTab
                                            key={occupancy.value}
                                            header={
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                    <Typography>{occupancy.label}</Typography>
                                                    <Tooltip title="Supprimer l'occupancy">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleDeleteOccupancy(room.value, occupancy.value)}
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            }
                                        >
                                            <InputTariff
                                                room={room}
                                                occupancy={occupancy}
                                                tariffValues={tariffValues}
                                                handleTariffUpdate={handleTariffUpdate}
                                                ratesheet={ratesheet}
                                                markup={markup}
                                            />
                                            <TariffMoreDetail 
                                                handleMoreOptionsClick={handleMoreOptionsClick} 
                                                open={openSections[`${room.value}-${occupancy.value}`]}
                                                form={form}
                                                tariffValues={tariffValues}
                                                handleTariffUpdate={handleTariffUpdate}
                                                room={room}
                                                occupancy={occupancy}
                                            />
                                        </AccordionTab>
                                    ))}
                                </Accordion>
                            ) : (
                                <Typography variant="body2" color="textSecondary">
                                    Aucune occupancy disponible
                                </Typography>
                            )}
                        </AccordionTab>
                    ))}
                </Accordion>
        </Box>
    );
};

export default InputRates;
