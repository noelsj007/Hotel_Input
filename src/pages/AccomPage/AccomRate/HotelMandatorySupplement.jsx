import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Toast } from "primereact/toast";

import { colors } from "../../../Const";
import { showToast, de_formatDate } from "../../../Helper";

import MandatorySupplement from "../../../components/Accom Input/Rates/MandatorySupplement/MandatorySupplement";
import CreateMandatorySupplement from "../../../components/Accom Input/Rates/MandatorySupplement/CreateMandatorySupplement";
import EditMandatorySupplement from "../../../components/Accom Input/Rates/MandatorySupplement/EditMandatorySupplement";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";

const HotelMandatorySupplement = () => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));

  const [mandatorySupplements, setMandatorySupplements] = useState([]);
  const [formMandatorySupplement, setFormMandatorySupplement] = useState([]);
  const toast = useRef(null);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editRowData, setEditRowData] = useState(null);

  // Filter states
  const [filterDateFrom, setFilterDateFrom] = useState(null);
  const [filterDateTo, setFilterDateTo] = useState(null);
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterMealPlan, setFilterMealPlan] = useState(null);

  // Previous filter values to track changes
  const [prevFilterDateFrom, setPrevFilterDateFrom] = useState(null);
  const [prevFilterDateTo, setPrevFilterDateTo] = useState(null);

  const fetchMandatorySupplement = useCallback(
    async (controller) => {
      if (!ratesheet?.RateSheetId) return;
      setLoading(true);
      try {
        const response = await axiosInstance.get(`/accom/MandatorySupplement`, {
          params: {
            RateSheetId: ratesheet.RateSheetId,
            FilterValidFrom: de_formatDate(filterDateFrom),
            FilterValidTo: de_formatDate(filterDateTo),
            FilterCategory: filterCategory,
            FilterMealPlan: filterMealPlan,
          },
          signal: controller?.signal,
        });
        if (response.status === 200) {
          setMandatorySupplements(response.data.mandatory);
        }
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          showToast(
            toast,
            "error",
            "Error",
            `Error fetching mandatory supplements: ${err}`
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [
      ratesheet?.RateSheetId,
      filterDateFrom,
      filterDateTo,
      filterCategory,
      filterMealPlan,
      toast,
    ]
  );

  const fetchMandatorySupplementForm = useCallback(async () => {
    if (!ratesheet?.RateSheetId) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `/accom/MandatorySupplementForm?RateSheetId=${ratesheet.RateSheetId}`
      );
      if (response.status === 200) {
        setFormMandatorySupplement(response.data.form);
      }
    } catch (err) {
      showToast(toast, "error", "Error", `Error fetching form data: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [ratesheet?.RateSheetId, toast]);

  // Initial fetch
  useEffect(() => {
    const controller = new AbortController();
    fetchMandatorySupplement(controller);
    fetchMandatorySupplementForm();

    return () => {
      controller.abort();
    };
  }, [
    ratesheet?.RateSheetId,
    filterCategory,
    filterMealPlan,
    fetchMandatorySupplement,
    fetchMandatorySupplementForm,
  ]);

  // Handle date filter changes with debouncing effect
  useEffect(() => {
    if (
      filterDateFrom !== prevFilterDateFrom ||
      filterDateTo !== prevFilterDateTo
    ) {
      setPrevFilterDateFrom(filterDateFrom);
      setPrevFilterDateTo(filterDateTo);

      const controller = new AbortController();
      fetchMandatorySupplement(controller);

      return () => {
        controller.abort();
      };
    }
  }, [
    filterDateFrom,
    filterDateTo,
    fetchMandatorySupplement,
    prevFilterDateFrom,
    prevFilterDateTo,
  ]);

  // Refresh function for child components
  const refreshData = () => {
    const controller = new AbortController();
    fetchMandatorySupplement(controller);
  };

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Compulsory Supplement</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <Button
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
          Create a Compulsory Supplement
        </Button>
      </Box>
      <MandatorySupplement
        data={mandatorySupplements}
        setData={setMandatorySupplements}
        openEditDialog={openEditDialog}
        setOpenEditDialog={setOpenEditDialog}
        setEditRowData={setEditRowData}
        toast={toast}
        showToast={showToast}
        refreshData={refreshData}
        loading={loading}
        form={formMandatorySupplement}
        // Filter props
        filterDateFrom={filterDateFrom}
        filterDateTo={filterDateTo}
        filterCategory={filterCategory}
        filterMealPlan={filterMealPlan}
        setFilterDateFrom={setFilterDateFrom}
        setFilterDateTo={setFilterDateTo}
        setFilterCategory={setFilterCategory}
        setFilterMealPlan={setFilterMealPlan}
      />
      {openDialog && (
        <CreateMandatorySupplement
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          form={formMandatorySupplement}
          fetchMandatorySupplement={refreshData}
          showToast={showToast}
          toast={toast}
        />
      )}
      {openEditDialog && (
        <EditMandatorySupplement
          open={openEditDialog}
          setOpenEditDialog={setOpenEditDialog}
          rowData={editRowData}
          form={formMandatorySupplement}
          ratesheet={ratesheet}
          toast={toast}
          showToast={showToast}
          refreshData={refreshData}
        />
      )}
    </Box>
  );
};

export default HotelMandatorySupplement;
