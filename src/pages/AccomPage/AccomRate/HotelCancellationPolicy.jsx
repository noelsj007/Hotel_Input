import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button } from "@mui/material";
import { Toast } from "primereact/toast";
import AddIcon from "@mui/icons-material/Add";

import CancellationPolicy from "../../../components/Accom Input/Rates/CancellationPolicy/CancellationPolicy";

import { colors } from "../../../Const";
import { showToast, de_formatDate } from "../../../Helper";

import CreateCancellationPolicy from "../../../components/Accom Input/Rates/CancellationPolicy/CreateCancellationPolicy";
import EditCancellationPolicy from "../../../components/Accom Input/Rates/CancellationPolicy/EditCancellationPolicy";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";

const HotelCancellationPolicy = () => {
  const ratesheet =
    JSON.parse(sessionStorage.getItem("selectedRateSheet")) || {};
  const toast = useRef(null);

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [cancellationPolicy, setCancellationPolicy] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 4, // Changed to 3 for testing pagination
    total_items: 0,
    total_pages: 0,
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // Filter states
  const [filterValidFrom, setFilterValidFrom] = useState(null);
  const [filterValidTo, setFilterValidTo] = useState(null);
  const [filterMeasureType, setFilterMeasureType] = useState(null);
  const [filterRoomType, setFilterRoomType] = useState(null);
  const [filterFromValue, setFilterFromValue] = useState(null);
  const [filterToValue, setFilterToValue] = useState(null);
  const [filterDescription, setFilterDescription] = useState("");
  const [filterValue, setFilterValue] = useState("");

  const fetchCancellationPolicy = useCallback(
    async (controller, page = 1) => {
      setLoading(true);
      try {
        const params = {
          RateSheetId: ratesheet.RateSheetId,
          page: page,
          page_size: pagination.page_size,
        };

        // Only add filters if they have values
        if (filterValidFrom)
          params.FilterValidFrom = de_formatDate(filterValidFrom);
        if (filterValidTo) params.FilterValidTo = de_formatDate(filterValidTo);
        if (filterMeasureType) params.FilterMeasureType = filterMeasureType;
        if (filterRoomType) params.FilterRoomType = filterRoomType;
        if (filterFromValue) params.FilterFromValue = filterFromValue;
        if (filterToValue) params.FilterToValue = filterToValue;
        if (filterDescription) params.FilterDescription = filterDescription;
        if (filterValue) params.FilterValue = filterValue;

        const response = await axiosInstance.get(`/accom/CancellationPolicy`, {
          params,
          signal: controller.signal,
        });

        setCancellationPolicy(response.data.cancellation_policy);
        setPagination(response.data.pagination);
        setLoading(false);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          showToast(
            toast,
            "error",
            "Error",
            `Error to fetch cancellation: ${err}`
          );
          setLoading(false);
        }
      }
    },
    [
      ratesheet.RateSheetId,
      pagination.page_size,
      filterValidFrom,
      filterValidTo,
      filterMeasureType,
      filterRoomType,
      filterFromValue,
      filterToValue,
      filterDescription,
      filterValue,
      toast,
    ]
  );

  const fetchCancellationPolicyForm = useCallback(async () => {
    setFormLoading(true);
    try {
      const response = await axiosInstance.get(
        `/accom/CancellationPolicyForm`,
        {
          params: {
            RateSheetId: ratesheet.RateSheetId,
          },
        }
      );
      setForm(response.data.form);
      setFormLoading(false);
    } catch (err) {
      showToast(toast, "error", "Error", `Error to fetch form: ${err}`);
      setFormLoading(false);
    }
  }, [ratesheet.RateSheetId, toast]);

  // Handle page change
  const handlePageChange = (newPage) => {
    const controller = new AbortController();
    fetchCancellationPolicy(controller, newPage);
    return () => {
      controller.abort();
    };
  };

  // Clear all filters
  const clearFilters = () => {
    setFilterValidFrom(null);
    setFilterValidTo(null);
    setFilterMeasureType(null);
    setFilterRoomType(null);
    setFilterFromValue(null);
    setFilterToValue(null);
    setFilterDescription("");
    setFilterValue("");
  };

  // FIXED: Initial load - only depend on ratesheet ID
  useEffect(() => {
    const controller = new AbortController();
    fetchCancellationPolicy(controller, 1);
    fetchCancellationPolicyForm();
    return () => {
      controller.abort();
    };
  }, [
    ratesheet.RateSheetId,
    fetchCancellationPolicy,
    fetchCancellationPolicyForm,
  ]);

  // FIXED: Handle filter changes - only depend on filter values
  useEffect(() => {
    const controller = new AbortController();
    fetchCancellationPolicy(controller, 1);
    return () => {
      controller.abort();
    };
  }, [
    filterValidFrom,
    filterValidTo,
    filterMeasureType,
    filterRoomType,
    filterFromValue,
    filterToValue,
    filterDescription,
    filterValue,
    fetchCancellationPolicy,
  ]);

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Cancellation Policy</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          disabled={formLoading}
          sx={{
            ml: "auto",
            mb: 0.5,
            height: "2.5rem",
            backgroundColor: colors.primary,
          }}
          onClick={() => setOpenDialog(true)}
        >
          Create a Cancellation Policy
        </Button>
      </Box>
      <CancellationPolicy
        data={cancellationPolicy}
        loading={loading}
        formLoading={formLoading}
        setLoading={setLoading}
        setOpenEditDialog={setOpenEditDialog}
        setEditRow={setEditRow}
        fetchCancellationPolicy={fetchCancellationPolicy}
        showToast={showToast}
        toast={toast}
        form={form}
        pagination={pagination}
        onPageChange={handlePageChange}
        clearFilters={clearFilters}
        // Filter props
        filterValidFrom={filterValidFrom}
        filterValidTo={filterValidTo}
        filterMeasureType={filterMeasureType}
        filterRoomType={filterRoomType}
        filterFromValue={filterFromValue}
        filterToValue={filterToValue}
        filterDescription={filterDescription}
        filterValue={filterValue}
        setFilterValidFrom={setFilterValidFrom}
        setFilterValidTo={setFilterValidTo}
        setFilterMeasureType={setFilterMeasureType}
        setFilterRoomType={setFilterRoomType}
        setFilterFromValue={setFilterFromValue}
        setFilterToValue={setFilterToValue}
        setFilterDescription={setFilterDescription}
        setFilterValue={setFilterValue}
      />
      {!!form && (
        <CreateCancellationPolicy
          open={openDialog}
          fetchCancellationPolicy={fetchCancellationPolicy}
          form={form}
          onClose={() => setOpenDialog(false)}
          ratesheet={ratesheet}
          showToast={showToast}
          toast={toast}
        />
      )}
      {!!editRow && (
        <EditCancellationPolicy
          rowData={editRow}
          open={openEditDialog}
          fetchCancellationPolicy={fetchCancellationPolicy}
          form={form}
          onClose={() => setOpenEditDialog(false)}
          ratesheet={ratesheet}
          showToast={showToast}
          toast={toast}
        />
      )}
    </Box>
  );
};

export default HotelCancellationPolicy;
