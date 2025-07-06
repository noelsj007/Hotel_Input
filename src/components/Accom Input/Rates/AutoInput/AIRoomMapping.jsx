import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Typography,
  Button,
  IconButton,
  ToggleButton,
} from "@mui/material";
import { Dropdown } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import { InputNumber } from "primereact/inputnumber";

import DeleteIcon from "@mui/icons-material/Delete";
import GirlIcon from "@mui/icons-material/Girl";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import RefreshIcon from "@mui/icons-material/Refresh";

import { colors } from "../../../../Const";

function showToast(toastRef, severity, summary, detail) {
  if (toastRef.current) {
    toastRef.current.show({ severity, summary, detail });
  }
}

export default function AIRoomMapping({
  ratesData,
  setRatesData,
  HotelId,
  ratesheet,
  onNext,
  sharingRate,
  uploadedFile,
}) {
  const toast = useRef(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reloadLoading, setReloadLoading] = useState(false);

  const [selectedMealPlan, setSelectedMealPlan] = useState(null);
  const [percAdultToChild, setPercAdultToChild] = useState(null);
  const [selectedMappings, setSelectedMappings] = useState({});
  const [visibleRooms, setVisibleRooms] = useState(
    Object.keys(ratesData || {})
  );
  const [visibleOccupancies, setVisibleOccupancies] = useState({});

  useEffect(() => {
    setVisibleRooms(Object.keys(ratesData || {}));
  }, [ratesData]);

  useEffect(() => {
    if (!ratesData) return;
    const initialVisibleOccupancies = {};
    Object.keys(ratesData).forEach((roomName) => {
      initialVisibleOccupancies[roomName] = Object.keys(ratesData[roomName]);
    });
    setVisibleOccupancies(initialVisibleOccupancies);
  }, [ratesData]);

  const fetchFormData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/accom/AutoInputRateForm`, {
        params: { HotelId: HotelId },
      });
      if (response.status === 200) {
        setForm(response.data.form);
      }
    } catch (err) {
      console.error("Failed to fetch form data", err);
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    if (HotelId) fetchFormData();
  }, [HotelId]);

  useEffect(() => {
    if (!ratesData || !form) return;

    const initialMappings = {};

    Object.keys(ratesData).forEach((roomName) => {
      initialMappings[roomName] = {
        room: null,
        occupancy: {},
        toggles: {},
        isSharing: false,
      };

      Object.keys(ratesData[roomName]).forEach((occupancyKey) => {
        initialMappings[roomName].occupancy[occupancyKey] = null;
        initialMappings[roomName].toggles[occupancyKey] = true;
      });
    });

    setSelectedMappings(initialMappings);
  }, []);

  const handleRoomChange = (roomName, value) => {
    setSelectedMappings((prev) => ({
      ...prev,
      [roomName]: {
        ...(prev[roomName] || {}),
        room: value,
      },
    }));
  };

  const handleOccupancyChange = (roomName, occupancyKey, value) => {
    setSelectedMappings((prev) => ({
      ...prev,
      [roomName]: {
        ...(prev[roomName] || {}),
        occupancy: {
          ...(prev[roomName]?.occupancy || {}),
          [occupancyKey]: value,
        },
      },
    }));
  };

  const handleToggleChange = (roomName, occupancyKey) => {
    setSelectedMappings((prev) => ({
      ...prev,
      [roomName]: {
        ...(prev[roomName] || {}),
        toggles: {
          ...(prev[roomName]?.toggles || {}),
          [occupancyKey]: !prev[roomName]?.toggles?.[occupancyKey],
        },
      },
    }));
  };

  const handleSharingToggle = (roomName) => {
    setSelectedMappings((prev) => ({
      ...prev,
      [roomName]: {
        ...prev[roomName],
        isSharing: !prev[roomName]?.isSharing,
      },
    }));
  };

  const handleRemoveRoom = (roomName) => {
    setVisibleRooms((prev) => prev.filter((name) => name !== roomName));

    setSelectedMappings((prev) => {
      const newMappings = { ...prev };
      delete newMappings[roomName];
      return newMappings;
    });
  };

  const handleRemoveOccupancy = (roomName, occupancyKey) => {
    setVisibleOccupancies((prev) => ({
      ...prev,
      [roomName]: prev[roomName].filter((key) => key !== occupancyKey),
    }));

    setSelectedMappings((prev) => {
      const newMappings = { ...prev };
      if (newMappings[roomName]?.occupancy) {
        delete newMappings[roomName].occupancy[occupancyKey];
        delete newMappings[roomName].toggles[occupancyKey];
      }
      return newMappings;
    });
  };

  const handleSave = async () => {
    setLoading(true);
    const payload = [];

    Object.entries(ratesData).forEach(([roomName, occupancies]) => {
      if (!visibleRooms.includes(roomName)) return;

      const selectedRoomType = selectedMappings[roomName]?.room;
      const selectedOccupancies = selectedMappings[roomName]?.occupancy;
      const toggles = selectedMappings[roomName]?.toggles || {};

      if (!selectedRoomType || !selectedOccupancies) return;

      Object.entries(occupancies).forEach(([occupancyKey, rateValue]) => {
        const selectedOccupancy = selectedOccupancies[occupancyKey];
        if (!selectedOccupancy) return;

        payload.push({
          room_name: roomName,
          occupancy_key: occupancyKey,
          rate: rateValue,
          room_type: selectedRoomType,
          occupancy: selectedOccupancy,
          meal_plan: selectedMealPlan,
          toggle_child: toggles[occupancyKey] || false,
        });
      });
    });

    try {
      const sharingRoomValues = Object.values(selectedMappings)
        .filter((room) => room.isSharing === true)
        .map((room) => room.room);
      const response = await axiosInstance.post("/accom/AutoInputRates", {
        type: "AiReader",
        room_rates: payload,
        base_meal_plan: selectedMealPlan,
        sharing_rates: sharingRate,
        perc_adult_to_child_rate: percAdultToChild,
        ratesheet: ratesheet,
        sharing_room: sharingRoomValues,
      });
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

  const handleReload = async () => {
    if (!uploadedFile) {
      showToast(toast, "error", "Error", "No file available to reload");
      return;
    }

    setReloadLoading(true);
    try {
      const formData = new FormData();
      formData.append("rates_file", uploadedFile);

      const response = await axiosInstance.post(
        "/accom/ExtractRateSheet",
        formData,
        {
          params: {
            HotelId: HotelId,
          },
        }
      );

      if (response.status === 200) {
        setRatesData(response.data.rooms);
        // Clear existing mappings since we have new data
        setSelectedMappings({});
        showToast(
          toast,
          "success",
          "Success",
          "Rate sheet reloaded successfully"
        );
      } else {
        showToast(toast, "error", "Error", "Failed to reload rate sheet");
      }
    } catch (error) {
      console.error("Error reloading rate sheet:", error);
      showToast(
        toast,
        "error",
        "Error",
        error.response
          ? error.response.data.details
          : "Failed to reload rate sheet"
      );
    } finally {
      setReloadLoading(false);
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h6">Configure Room Mappings</Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleReload}
          disabled={reloadLoading || !uploadedFile}
          sx={{
            color: colors.primary,
            borderColor: colors.primary,
            "&:hover": {
              borderColor: colors.primary,
              backgroundColor: `${colors.primary}`,
            },
          }}
        >
          {reloadLoading ? "Reloading..." : "Reload Rate Sheet"}
        </Button>
      </Box>

      {form && (
        <Box
          sx={{
            width: "100%",
            mb: 4,
            display: "flex",
            gap: 2,
          }}
        >
          <Dropdown
            value={selectedMealPlan}
            onChange={(e) => setSelectedMealPlan(e.value)}
            options={form.meal_plan.options}
            optionLabel="label"
            placeholder="Select a Meal Plan"
            style={{ width: "100%" }}
          />
          <InputNumber
            value={percAdultToChild}
            onValueChange={(e) => setPercAdultToChild(e.value)}
            suffix=" %"
            placeholder="% For child in own room"
          />
        </Box>
      )}

      {form && ratesData && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            justifyContent: "space-between",
          }}
        >
          {visibleRooms.map((roomName) => {
            const occupancies = ratesData[roomName];
            return (
              <Box
                key={roomName}
                sx={{
                  flex: "1 1 calc(50% - 16px)",
                  p: 2,
                  mb: 2,
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  boxSizing: "border-box",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">{roomName}</Typography>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <ToggleButton
                      value="check"
                      selected={selectedMappings[roomName]?.isSharing || false}
                      onChange={() => handleSharingToggle(roomName)}
                      size="small"
                      color="primary"
                      title="Calculate sharing rate"
                    >
                      <FamilyRestroomIcon />
                    </ToggleButton>
                    <IconButton
                      onClick={() => handleRemoveRoom(roomName)}
                      size="small"
                      sx={{ color: colors.alert }}
                      title="Remove this Room"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Dropdown
                    value={selectedMappings[roomName]?.room || null}
                    onChange={(e) => handleRoomChange(roomName, e.value)}
                    options={form.rooms.options}
                    optionLabel="label"
                    placeholder="Select a Room Mapping"
                    style={{ width: "100%" }}
                    filter
                  />
                </Box>

                {Object.keys(occupancies)
                  .filter((occupancyKey) =>
                    visibleOccupancies[roomName]?.includes(occupancyKey)
                  )
                  .map((occupancyKey) => (
                    <Box key={occupancyKey} sx={{ mb: 2 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ mb: 1, color: colors.mtco }}
                      >
                        {occupancyKey}
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Dropdown
                          value={
                            selectedMappings[roomName]?.occupancy?.[
                              occupancyKey
                            ] || null
                          }
                          onChange={(e) =>
                            handleOccupancyChange(
                              roomName,
                              occupancyKey,
                              e.value
                            )
                          }
                          options={form.occupancy.options}
                          optionLabel="label"
                          placeholder="Select an Occupancy Mapping"
                          style={{ width: "100%" }}
                        />
                        <InputNumber
                          value={
                            selectedMappings[roomName]?.toggles?.[
                              occupancyKey
                            ] || null
                          }
                          onValueChange={(e) => {
                            setSelectedMappings((prev) => ({
                              ...prev,
                              [roomName]: {
                                ...(prev[roomName] || {}),
                                toggles: {
                                  ...(prev[roomName]?.toggles || {}),
                                  [occupancyKey]: e.value,
                                },
                              },
                            }));
                          }}
                          min={0}
                          max={100}
                          showButtons
                          style={{ width: "4rem" }}
                          buttonLayout="vertical"
                          placeholder="% Reduce"
                          inputStyle={{ textAlign: "center" }}
                        />
                        <IconButton
                          onClick={() =>
                            handleRemoveOccupancy(roomName, occupancyKey)
                          }
                          size="small"
                          sx={{ color: colors.alert }}
                          title="Remove this Occupancy"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
              </Box>
            );
          })}
        </Box>
      )}

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          sx={{ backgroundColor: colors.success }}
          onClick={handleSave}
          loading={loading}
        >
          Save & Next
        </Button>
      </Box>
    </>
  );
}
