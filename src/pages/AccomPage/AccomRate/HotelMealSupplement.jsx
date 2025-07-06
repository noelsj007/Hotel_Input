import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button } from "@mui/material";
import { Toast } from "primereact/toast";
import AddIcon from "@mui/icons-material/Add";

import { colors } from "../../../Const";
import { showToast, de_formatDate } from "../../../Helper";

import MealSupplement from "../../../components/Accom Input/Rates/MealSupplement/MealSupplement";
import AddMealSupplement from "../../../components/Accom Input/Rates/MealSupplement/AddMealSupplement";
import EditMealSupplement from "../../../components/Accom Input/Rates/MealSupplement/EditMealSupplement";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";

const HotelMealSupplement = () => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));

  const toast = useRef(null);

  const [mealSupplement, setMealSupplement] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [editRow, setEditRow] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);

  // Filter states - includes date filtering for period column
  const [filterMealPlan, setFilterMealPlan] = useState(null);
  const [filterIsVilla, setFilterIsVilla] = useState(null);
  const [filterValidFrom, setFilterValidFrom] = useState(null);
  const [filterValidTo, setFilterValidTo] = useState(null);

  // Previous filter values to detect changes for date filters
  const [prevFilterValidFrom, setPrevFilterValidFrom] = useState(null);
  const [prevFilterValidTo, setPrevFilterValidTo] = useState(null);

  const fetchMealSupplement = useCallback(
    async (controller) => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(`/accom/MealSupplement`, {
          params: {
            RateSheetId: ratesheet.RateSheetId,
            // Send date filters to backend for period filtering
            FilterValidFrom: de_formatDate(filterValidFrom),
            FilterValidTo: de_formatDate(filterValidTo),
          },
          signal: controller?.signal,
        });
        setMealSupplement(response.data.meal_supplement);
        setLoading(false);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          showToast(
            toast,
            "error",
            "Error",
            `Error fetching meal supplements: ${err.message}`
          );
          setLoading(false);
        }
      }
    },
    [ratesheet.RateSheetId, filterValidFrom, filterValidTo, toast]
  );

  const fetchMealSupplementForm = useCallback(async () => {
    try {
      const response = await axiosInstance.get(`/accom/MealSupplementForm`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
        },
      });
      if (response.status === 200) {
        setForm(response.data.form);
      }
    } catch (err) {
      showToast(toast, "error", "Error", `Error fetching form: ${err.message}`);
    }
  }, [ratesheet.RateSheetId, toast]);

  // Effect for initial load and basic filter changes
  useEffect(() => {
    const controller = new AbortController();
    fetchMealSupplement(controller);
    return () => {
      controller.abort();
    };
  }, [
    ratesheet.RateSheetId,
    filterMealPlan,
    filterIsVilla,
    fetchMealSupplement,
  ]);

  // Effect for date filter changes (with debouncing logic)
  useEffect(() => {
    if (
      filterValidFrom !== prevFilterValidFrom ||
      filterValidTo !== prevFilterValidTo
    ) {
      setPrevFilterValidFrom(filterValidFrom);
      setPrevFilterValidTo(filterValidTo);

      const controller = new AbortController();
      fetchMealSupplement(controller);
      return () => {
        controller.abort();
      };
    }
  }, [
    filterValidFrom,
    filterValidTo,
    fetchMealSupplement,
    prevFilterValidFrom,
    prevFilterValidTo,
  ]);

  useEffect(() => {
    fetchMealSupplementForm();
  }, [fetchMealSupplementForm]);

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Meal Supplement</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <Button
          disabled={form === null}
          variant="contained"
          startIcon={<AddIcon />}
          sx={{
            ml: "auto",
            mb: 0.5,
            height: "2.5rem",
            backgroundColor: colors.primary,
          }}
          onClick={() => setOpenDialog(true)}
        >
          Create a Meal Supplement
        </Button>
      </Box>
      <MealSupplement
        data={mealSupplement}
        loading={loading}
        setLoading={setLoading}
        setOpenEditDialog={setOpenEditDialog}
        setEditRow={setEditRow}
        fetchMealSupplement={fetchMealSupplement}
        showToast={showToast}
        toast={toast}
        form={form}
        // Filter props - includes all filter types
        filterMealPlan={filterMealPlan}
        setFilterMealPlan={setFilterMealPlan}
        filterIsVilla={filterIsVilla}
        setFilterIsVilla={setFilterIsVilla}
        filterValidFrom={filterValidFrom}
        filterValidTo={filterValidTo}
        setFilterValidFrom={setFilterValidFrom}
        setFilterValidTo={setFilterValidTo}
      />

      {openDialog && (
        <AddMealSupplement
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          form={form}
          fetchMealSupplement={fetchMealSupplement}
          showToast={showToast}
          toast={toast}
        />
      )}
      {openEditDialog && (
        <EditMealSupplement
          open={openEditDialog}
          handleClose={() => setOpenEditDialog(false)}
          form={form}
          fetchMealSupplement={fetchMealSupplement}
          showToast={showToast}
          toast={toast}
          editRow={editRow}
        />
      )}
    </Box>
  );
};

export default HotelMealSupplement;
