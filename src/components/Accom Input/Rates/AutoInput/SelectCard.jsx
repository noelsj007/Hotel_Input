/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Button, Typography, IconButton } from "@mui/material";
import { Select as AntSelect } from "antd";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { FileUpload } from "primereact/fileupload";

import CloseIcon from "@mui/icons-material/Close";

import { colors } from "../../../../Const";

const SelectCard = ({
  hotelId,
  setRates,
  setSharingRate,
  setRoomTypes,
  inputMode,
  setInputMode,
  cardIds,
  setCardIds,
  uploadedFile,
  setUploadedFile,
  ratesheet,
  showToast,
  toast,
  onNext,
}) => {
  const [loading, setLoading] = useState(false);

  const handleProcess = async () => {
    setLoading(true);
    try {
      if (inputMode === "API") {
        const response = await axiosInstance.get("/accom/ImportApiRate", {
          params: {
            RateSheetId: ratesheet.RateSheetId,
            CardIds: cardIds.join(","),
          },
        });
        if (response.status === 200) {
          setRates(response.data.rates);
          setRoomTypes(response.data.room_type_option);
          showToast(toast, "success", "Success", "Rates imported");
          onNext();
        } else {
          showToast(toast, "error", "Error", response.data.details);
        }
      } else if (inputMode === "RatesheetReader") {
        const formData = new FormData();
        formData.append("rates_file", uploadedFile);

        const responseReader = await axiosInstance.post(
          "/accom/ExtractRateSheet",
          formData,
          {
            params: {
              HotelId: hotelId,
            },
          }
        );
        if (responseReader.status === 200) {
          setRates(responseReader.data.rooms);
          setSharingRate(responseReader.data.supplement);
          onNext();
        } else {
          showToast(toast, "error", "Error", responseReader.data.details);
        }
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
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <ToggleButtonGroup
        color="primary"
        value={inputMode}
        exclusive
        onChange={(e, newValue) => {
          if (newValue !== null) setInputMode(newValue);
        }}
        aria-label="Platform"
      >
        <ToggleButton value="API">API Input</ToggleButton>
        <ToggleButton value="RatesheetReader">Rate Sheet Reader</ToggleButton>
      </ToggleButtonGroup>
      {inputMode === "API" && (
        <AntSelect
          mode="tags"
          style={{ minWidth: "50%" }}
          placeholder="Enter Card Ids"
          value={cardIds}
          onChange={(values) => {
            const nums = values
              .map((v) => parseInt(v))
              .filter((v) => !isNaN(v));
            setCardIds(nums);
          }}
        />
      )}
      {inputMode === "RatesheetReader" && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            minWidth: "50%",
          }}
        >
          {!uploadedFile ? (
            <FileUpload
              name="file"
              accept=".xlsx,.xls,.pdf"
              mode="basic"
              auto
              chooseLabel="Upload your Rate Sheet"
              customUpload
              uploadHandler={(event) => {
                const file = event.files[0];
                setUploadedFile(file);
              }}
              style={{ flex: 1 }}
            />
          ) : (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                padding: "8px 12px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                backgroundColor: "#f5f5f5",
                flex: 1,
              }}
            >
              <Typography variant="body2" sx={{ flex: 1 }}>
                {uploadedFile.name}
              </Typography>
              <IconButton
                size="small"
                onClick={() => setUploadedFile(null)}
                sx={{ color: colors.alert }}
                title="Remove file"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Box>
      )}
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          sx={{ backgroundColor: colors.success }}
          onClick={handleProcess}
          loading={loading}
        >
          Process
        </Button>
      </Box>
    </Box>
  );
};

export default SelectCard;
