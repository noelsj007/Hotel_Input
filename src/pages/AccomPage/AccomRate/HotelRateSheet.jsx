import { useEffect, useState, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import axiosInstance from "../../../AuthMidleware.jsx";

import { Box, Button, Typography } from "@mui/material";
import { Toast } from "primereact/toast";

import AddIcon from "@mui/icons-material/Add";

import RateSheet from "../../../components/Accom Input/Rates/RateSheet/RateSheet.jsx";
import RateSheetStepper from "../../../components/Accom Input/Rates/RateSheet/RateSheetStepper.jsx";
import EditRateSheet from "../../../components/Accom Input/Rates/RateSheet/EditRateSheet.jsx";

import { de_formatDate, showToast } from "../../../Helper.jsx";
import { colors } from "../../../Const.jsx";

const HotelRateSheet = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const HotelId = queryParams.get("HotelId");
  const toast = useRef(null);

  const [hotel, setHotel] = useState(null);
  const [ratesheets, setRateSheets] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState(null);

  const [stepperOpen, setStepperOpen] = useState(false);
  const [editRowOpen, setEditRowOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const [filterValidFrom, setFilterValidFrom] = useState(null);
  const [filterValidTo, setFilterValidTo] = useState(null);
  const [filterAgencyCountry, setFilterAgencyCountry] = useState(null);

  const fetchData = useCallback(
    async (controller) => {
      if (!HotelId) {
        setError("HotelId est requis");
        setLoading(false);
        return;
      }

      try {
        const response = await axiosInstance.get("/accom/Ratesheet", {
          params: {
            HotelId: HotelId,
            FilterValidFrom: de_formatDate(filterValidFrom),
            FilterValidTo: de_formatDate(filterValidTo),
            FilterAgencyCountry: filterAgencyCountry,
          },
          signal: controller.signal,
        });
        const data = response.data;
        if (!data.hotel) {
          setError("Aucun hôtel trouvé pour cet ID.");
        } else {
          setHotel(data.hotel);
          setRateSheets(data.rateSheets);
          sessionStorage.setItem("selectedHotel", JSON.stringify(data.hotel));
        }
      } catch (err) {
        setError(
          "Une erreur est survenue lors de la récupération des données."
        );
        console.error("Erreur lors de la récupération des données :", err);
      } finally {
        setLoading(false);
      }
    },
    [HotelId, filterValidFrom, filterValidTo, filterAgencyCountry]
  );

  const fetchFormData = useCallback(async () => {
    setFormLoading(true);
    try {
      const response = await axiosInstance.get(`/accom/RatesheetForm`, {
        params: { HotelId: HotelId },
      });
      if (response.status === 200) {
        setForm(response.data.form);
      }
    } catch (err) {
      setError("Une erreur est survenue lors de la récupération des données.");
      console.error("Erreur lors de la récupération des données :", err);
    } finally {
      setFormLoading(false);
    }
  }, [HotelId]);

  useEffect(() => {
    fetchFormData();
  }, [HotelId, fetchFormData]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller);
  }, [fetchData]);

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: 4,
          color: colors.alert,
        }}
      >
        <Typography variant="h6">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Typography variant="h4">Hotel Ratesheet</Typography>
        {hotel && (
          <Typography
            variant="subtitle1"
            sx={{ ml: 5, mt: 1, color: colors.secondary }}
          >
            {hotel.HotelName}
          </Typography>
        )}
        <Button
          variant="contained"
          loading={formLoading}
          startIcon={<AddIcon />}
          onClick={() => setStepperOpen(true)}
          sx={{
            ml: "auto",
            backgroundColor: colors.primary,
          }}
        >
          Create Rate Sheet
        </Button>
      </Box>
      <RateSheet
        rateSheets={ratesheets}
        fetchData={fetchData}
        showToast={showToast}
        toast={toast}
        loading={loading}
        setLoading={setLoading}
        setEditRow={setEditRow}
        setEditRowOpen={setEditRowOpen}
        formLoading={formLoading}
        form={form}
        setFilterValidFrom={setFilterValidFrom}
        setFilterValidTo={setFilterValidTo}
        setFilterAgencyCountry={setFilterAgencyCountry}
        filterValidFrom={filterValidFrom}
        filterValidTo={filterValidTo}
        filterAgencyCountry={filterAgencyCountry}
      />

      <RateSheetStepper
        hotelId={HotelId}
        open={stepperOpen}
        fetchData={fetchData}
        onClose={() => setStepperOpen(false)}
        form={form}
        showToast={showToast}
        toast={toast}
      />

      {!!editRow && (
        <EditRateSheet
          editRow={editRow}
          form={form}
          fetchData={fetchData}
          showToast={showToast}
          toast={toast}
          open={editRowOpen}
          onClose={() => setEditRowOpen(false)}
        />
      )}
    </Box>
  );
};

export default HotelRateSheet;
