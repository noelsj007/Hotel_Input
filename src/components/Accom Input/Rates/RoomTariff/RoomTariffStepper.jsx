/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";
import { Button, Box } from "@mui/material";

import { colors } from "../../../../Const";
import { formatPeriods } from "../../../../Helper";

import SelectGlobalInfo from "./SelectGlobalInfo";
import InputRates from "./InputRates";

const RoomTariffStepper = ({
  ratesheet,
  form,
  showToast,
  toast,
  fetchRoomTariffs,
  onHide,
}) => {
  const stepperRef = useRef(null);

  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);

  const [periods, setPeriods] = useState([]);
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [tariffValues, setTariffValues] = useState([]);
  const [generalInfo, setGeneralInfo] = useState([]);
  const [localRoomOptions, setLocalRoomOptions] = useState(
    form.room_detail.options
  );

  const [loading, setLoading] = useState(false);

  const handleGoToInputTariff = async () => {
    setLoading(true);
    const response = await axiosInstance.post(
      "/accom/RoomTariffForm",
      selectedRooms
    );
    if (response.status === 200) {
      setGeneralInfo(response.data.room_general_info);
    }
    if (stepperRef.current) {
      stepperRef.current.nextCallback();
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setLoading(true);

    try {
      let successCount = 0;

      const activeTariffValues = tariffValues.filter((tariff) => {
        const room = localRoomOptions.find((r) => r.value === tariff.room);
        return (
          room && room.options.some((opt) => opt.value === tariff.occupancy)
        );
      });

      for (let i = 0; i < activeTariffValues.length; i++) {
        const tariff = activeTariffValues[i];

        const roomData = {
          room_detail: tariff.room,
          occupancy: tariff.occupancy,
          client_category: tariff.clientCategory,
          tariff_type: tariff.tariffType || "PAX",
          claim_adult_rate: tariff.adultClaim || 0,
          claim_child_rate: tariff.childClaim || 0,
          claim_teen_rate: tariff.teenClaim || 0,
          claim_infant_rate: tariff.infantClaim || 0,
          cost_adult_rate: tariff.adultCost || 0,
          cost_child_rate: tariff.childCost || 0,
          cost_teen_rate: tariff.teenCost || 0,
          cost_infant_rate: tariff.infantCost || 0,
          minimum_pax_count: tariff.minimumPax || 0,
          minimum_stay: tariff.minimumStay || 1,
          currency_claim: ratesheet.CurrencyClaim,
          currency_cost: ratesheet.CurrencyCost,
          booking_room_period: [],
          validity: formatPeriods(periods, "DATE"),
          RateSheet: ratesheet.RateSheetId,
          remarks: tariff.remarks || "",
          is_web: tariff.isWeb || false,
          combination_pax: tariff.combination_pax,
        };

        if (
          roomData["claim_adult_rate"] +
            roomData["claim_teen_rate"] +
            roomData["claim_child_rate"] +
            roomData["claim_infant_rate"] >
          0
        ) {
          const response = await axiosInstance.post(
            "/accom/RoomTariff",
            roomData
          );
          if (response.status === 201) {
            successCount++;
          }
        }
      }

      const controller = new AbortController();
      await fetchRoomTariffs(controller);

      if (successCount === activeTariffValues.length) {
        showToast(toast, "success", "Success", "All Room Tariffs created");
        onHide();
      } else if (successCount > 0) {
        showToast(
          toast,
          "warn",
          "Warning",
          `${successCount} Room Tariffs created on ${activeTariffValues.length}`
        );
        onHide();
      } else {
        showToast(toast, "error", "Error", "No Room Tariffs created");
      }
    } catch (error) {
      console.error(
        "Error:",
        error.response ? error.response.data : error.message
      );
      showToast(toast, "error", "Error", "Failed to create Room Tariffs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stepper ref={stepperRef}>
      <StepperPanel header="Select Global Info">
        <Box className="content">
          <SelectGlobalInfo
            ratesheet={ratesheet}
            dateFrom={dateFrom}
            setDateFrom={setDateFrom}
            dateTo={dateTo}
            setDateTo={setDateTo}
            periods={periods}
            setPeriods={setPeriods}
            form={form}
            selectedRooms={selectedRooms}
            setSelectedRooms={setSelectedRooms}
          />
        </Box>
        <Box
          className="action"
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            padding: 2,
            borderTop: "1px solid #ddd",
            backgroundColor: "white",
            marginTop: 2,
          }}
        >
          <Button
            variant="contained"
            sx={{ backgroundColor: colors.primary }}
            onClick={handleGoToInputTariff}
            disabled={periods.length === 0 || selectedRooms.length === 0}
            loading={loading}
          >
            Next
          </Button>
        </Box>
      </StepperPanel>

      <StepperPanel header="Input Tariff">
        <Box className="content">
          {selectedRooms && (
            <InputRates
              selectedRooms={selectedRooms}
              form={form}
              ratesheet={ratesheet}
              tariffValues={tariffValues}
              setTariffValues={setTariffValues}
              generalInfo={generalInfo}
              localRoomOptions={localRoomOptions}
              setLocalRoomOptions={setLocalRoomOptions}
            />
          )}
        </Box>
        <Box
          className="action"
          sx={{
            display: "flex",
            justifyContent: "space-between",
            padding: 2,
            borderTop: "1px solid #ddd",
            backgroundColor: "white",
            marginTop: 2,
          }}
        >
          <Button
            variant="outlined"
            sx={{ color: colors.primary }}
            onClick={() => stepperRef.current.prevCallback()}
          >
            Back
          </Button>
          <Button
            variant="contained"
            sx={{ backgroundColor: colors.success }}
            onClick={handleSave}
            loading={loading}
          >
            Save
          </Button>
        </Box>
      </StepperPanel>
    </Stepper>
  );
};

export default RoomTariffStepper;
