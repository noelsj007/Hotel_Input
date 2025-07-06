import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Button, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import { Dropdown } from "primereact/dropdown";

import { colors } from "../../../../Const";

export default function RoomMapping({
  rates,
  setRates,
  roomTypes,
  ratesheet,
  showToast,
  toast,
  onNext,
}) {
  const [loading, setLoading] = useState(false);

  const handleRoomTypeChange = (index, selectedRoomType) => {
    const updatedRates = [...rates];
    updatedRates[index] = {
      ...updatedRates[index],
      MtcoRoomType: selectedRoomType,
    };
    setRates(updatedRates);
  };

  const handleRemoveRate = (indexToRemove) => {
    const updatedRates = rates.filter((_, index) => index !== indexToRemove);
    setRates(updatedRates);
  };

  const handleSave = async () => {
    setLoading(true);

    const payload = {
      room_rates: rates,
      ratesheet: ratesheet,
    };

    try {
      const response = await axiosInstance.post(
        "/accom/AutoInputRates",
        payload
      );
      if (response.status === 201) {
        showToast(toast, "success", "Success", "Rates imported");
        onNext();
      } else {
        showToast(toast, "error", "Error", response.data.details);
      }
    } catch (error) {
      showToast(
        toast,
        "error",
        "Error",
        error.response ? error.response.data.details : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {rates?.map((rate, rate_index) => (
          <Box
            key={rate_index}
            sx={{
              border: "1px solid #ccc",
              p: 2,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                External Room Name: {rate.RoomName}
              </Typography>
              <Dropdown
                value={rate.MtcoRoomType || null}
                onChange={(e) => handleRoomTypeChange(rate_index, e.value)}
                options={roomTypes || []}
                optionLabel="RoomTypeName"
                filter
                showClear
                checkmark
                highlightOnSelect={false}
                placeholder="Select a Room"
              />
            </Box>

            <IconButton
              aria-label="delete"
              onClick={() => handleRemoveRate(rate_index)}
              size="small"
              sx={{ ml: 2, color: colors.alert }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        ))}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          sx={{ backgroundColor: colors.success }}
          onClick={handleSave}
          loading={loading}
        >
          Process
        </Button>
      </Box>
    </Box>
  );
}
