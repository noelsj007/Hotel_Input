import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button } from "@mui/material";
import { Toast } from "primereact/toast";

import AddIcon from "@mui/icons-material/Add";

import SharingSupplementTable from "../../../components/Accom Input/Rates/SharingSupplements/SharingSupplementTable";
import CreateSharingSupplement from "../../../components/Accom Input/Rates/SharingSupplements/CreateSharingSupplement";
import EditSharingSupplement from "../../../components/Accom Input/Rates/SharingSupplements/EditSharingSupplement";
import DuplicateSharingSupplement from "../../../components/Accom Input/Rates/SharingSupplements/DuplicateSharingSupplement";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";

import { showToast } from "../../../Helper";
import { colors } from "../../../Const";

export default function HotelSharingSupplement() {
  const toast = useRef(null);
  const ratesheet =
    JSON.parse(sessionStorage.getItem("selectedRateSheet")) || {};

  const [list, setList] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 10,
    total_items: 0,
    total_pages: 0,
  });
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [duplicateDialog, setDuplicateDialog] = useState(false);
  const [duplicateRow, setDuplicateRow] = useState(null);

  // Filter states
  const [filterValidFrom, setFilterValidFrom] = useState(null);
  const [filterValidTo, setFilterValidTo] = useState(null);
  const [filterRoomDetail, setFilterRoomDetail] = useState(null);
  const [filterOccupancy, setFilterOccupancy] = useState(null);
  const [filterMealPlan, setFilterMealPlan] = useState(null);
  const [filterCurrency, setFilterCurrency] = useState(null);
  const [filterMinAdultRate, setFilterMinAdultRate] = useState("");
  const [filterMaxAdultRate, setFilterMaxAdultRate] = useState("");
  const [filterMinTeenRate, setFilterMinTeenRate] = useState("");
  const [filterMaxTeenRate, setFilterMaxTeenRate] = useState("");
  const [filterMinChildRate, setFilterMinChildRate] = useState("");
  const [filterMaxChildRate, setFilterMaxChildRate] = useState("");

  const fetchSharingSupplements = useCallback(
    async (page = 1) => {
      const formatDateForAPI = (date) => {
        if (!date) return null;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      };

      setLoading(true);
      try {
        const params = {
          RateSheetId: ratesheet.RateSheetId,
          page: page,
          page_size: pagination.page_size,
        };

        // Add optional filter parameters if they exist
        if (filterValidFrom)
          params.FilterValidFrom = formatDateForAPI(filterValidFrom);
        if (filterValidTo)
          params.FilterValidTo = formatDateForAPI(filterValidTo);
        if (filterRoomDetail) params.FilterRoomDetail = filterRoomDetail;
        if (filterOccupancy) params.FilterOccupancies = filterOccupancy;
        if (filterMealPlan) params.FilterMealPlan = filterMealPlan;
        if (filterCurrency) params.FilterCurrency = filterCurrency;
        if (filterMinAdultRate) params.FilterMinAdultRate = filterMinAdultRate;
        if (filterMaxAdultRate) params.FilterMaxAdultRate = filterMaxAdultRate;
        if (filterMinTeenRate) params.FilterMinTeenRate = filterMinTeenRate;
        if (filterMaxTeenRate) params.FilterMaxTeenRate = filterMaxTeenRate;
        if (filterMinChildRate) params.FilterMinChildRate = filterMinChildRate;
        if (filterMaxChildRate) params.FilterMaxChildRate = filterMaxChildRate;

        const { data } = await axiosInstance.get("/accom/SharingSupplement", {
          params,
        });
        setList(data.sharing_supplement || []);
        setPagination(data.pagination);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          showToast(toast, "error", "Error", err.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [
      ratesheet.RateSheetId,
      pagination.page_size,
      filterValidFrom,
      filterValidTo,
      filterRoomDetail,
      filterOccupancy,
      filterMealPlan,
      filterCurrency,
      filterMinAdultRate,
      filterMaxAdultRate,
      filterMinTeenRate,
      filterMaxTeenRate,
      filterMinChildRate,
      filterMaxChildRate,
      toast,
    ]
  );

  const fetchSharingSupplementForm = useCallback(async () => {
    try {
      const response = await axiosInstance.get(`/accom/SharingSupplementForm`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
        },
      });
      if (response.status === 200) {
        setForm(response.data.form);
      }
    } catch (err) {
      showToast(
        toast,
        "error",
        "Error",
        `Error to fetch sharing supplement: ${err}`
      );
    }
  }, [ratesheet.RateSheetId, toast]);

  // Handle page change
  const handlePageChange = (newPage) => {
    fetchSharingSupplements(newPage);
  };

  // Clear filters function
  const clearFilters = () => {
    setFilterValidFrom(null);
    setFilterValidTo(null);
    setFilterRoomDetail(null);
    setFilterOccupancy(null);
    setFilterMealPlan(null);
    setFilterCurrency(null);
    setFilterMinAdultRate("");
    setFilterMaxAdultRate("");
    setFilterMinTeenRate("");
    setFilterMaxTeenRate("");
    setFilterMinChildRate("");
    setFilterMaxChildRate("");
  };

  // Trigger fetch when filters change (reset to page 1)
  useEffect(() => {
    if (ratesheet.RateSheetId) {
      fetchSharingSupplements(1);
    }
  }, [
    filterValidFrom,
    filterValidTo,
    filterRoomDetail,
    filterOccupancy,
    filterMealPlan,
    filterCurrency,
    filterMinAdultRate,
    filterMaxAdultRate,
    filterMinTeenRate,
    filterMaxTeenRate,
    filterMinChildRate,
    filterMaxChildRate,
    ratesheet.RateSheetId,
    fetchSharingSupplements,
  ]);

  // Initial data fetch
  useEffect(() => {
    if (ratesheet.RateSheetId) {
      fetchSharingSupplementForm();
    }
  }, [ratesheet.RateSheetId, fetchSharingSupplementForm]);

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Sharing Supplements</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <Box style={{ marginLeft: "auto" }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            disabled={form === null}
            sx={{
              ml: "auto",
              mb: 0.5,
              height: "2.5rem",
              backgroundColor: colors.primary,
            }}
            onClick={() => setOpenDialog(true)}
          >
            Create a Sharing Supplement
          </Button>
        </Box>
      </Box>

      <SharingSupplementTable
        data={list}
        loading={loading}
        setLoading={setLoading}
        ratesheet={ratesheet}
        fetchSharingSupplements={fetchSharingSupplements}
        showToast={showToast}
        toast={toast}
        setEditDialog={setEditDialog}
        setEditRow={setEditRow}
        setDuplicateDialog={setDuplicateDialog}
        setDuplicateRow={setDuplicateRow}
        form={form}
        pagination={pagination}
        onPageChange={handlePageChange}
        clearFilters={clearFilters}
        // Filter props
        filterValidFrom={filterValidFrom}
        filterValidTo={filterValidTo}
        filterRoomDetail={filterRoomDetail}
        filterOccupancy={filterOccupancy}
        filterMealPlan={filterMealPlan}
        filterCurrency={filterCurrency}
        filterMinAdultRate={filterMinAdultRate}
        filterMaxAdultRate={filterMaxAdultRate}
        filterMinTeenRate={filterMinTeenRate}
        filterMaxTeenRate={filterMaxTeenRate}
        filterMinChildRate={filterMinChildRate}
        filterMaxChildRate={filterMaxChildRate}
        setFilterValidFrom={setFilterValidFrom}
        setFilterValidTo={setFilterValidTo}
        setFilterRoomDetail={setFilterRoomDetail}
        setFilterOccupancy={setFilterOccupancy}
        setFilterMealPlan={setFilterMealPlan}
        setFilterCurrency={setFilterCurrency}
        setFilterMinAdultRate={setFilterMinAdultRate}
        setFilterMaxAdultRate={setFilterMaxAdultRate}
        setFilterMinTeenRate={setFilterMinTeenRate}
        setFilterMaxTeenRate={setFilterMaxTeenRate}
        setFilterMinChildRate={setFilterMinChildRate}
        setFilterMaxChildRate={setFilterMaxChildRate}
      />

      {!!openDialog && (
        <CreateSharingSupplement
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          form={form}
          fetchSharingSupplements={fetchSharingSupplements}
          ratesheet={ratesheet}
          showToast={showToast}
          toast={toast}
        />
      )}

      {!!editDialog && (
        <EditSharingSupplement
          editRow={editRow}
          open={editDialog}
          handleClose={() => setEditDialog(false)}
          form={form}
          fetchSharingSupplements={fetchSharingSupplements}
          ratesheet={ratesheet}
          showToast={showToast}
          toast={toast}
        />
      )}

      {!!duplicateDialog && (
        <DuplicateSharingSupplement
          sourceRow={duplicateRow}
          open={duplicateDialog}
          handleClose={() => setDuplicateDialog(false)}
          form={form}
          fetchSharingSupplements={fetchSharingSupplements}
          ratesheet={ratesheet}
          showToast={showToast}
          toast={toast}
        />
      )}
    </Box>
  );
}
