import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography } from "@mui/material";
import { Toast } from "primereact/toast";
import { SplitButton } from "primereact/splitbutton";

import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";

import { colors } from "../../../Const";
import { showToast, de_formatDate } from "../../../Helper";

import RoomTariff from "../../../components/Accom Input/Rates/RoomTariff/RoomTariff";
import AddRoomTariff from "../../../components/Accom Input/Rates/RoomTariff/AddRoomTariff";
import EditRoomTariff from "../../../components/Accom Input/Rates/RoomTariff/EditRoomTariff";
import DuplicateRoomTariff from "../../../components/Accom Input/Rates/RoomTariff/DuplicateRoomTariff";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";
import AutoInput from "../../../components/Accom Input/Rates/AutoInput/AutoInput";
import RateReport from "../../../components/Accom Input/Rates/RoomTariff/RateReport";

const HotelRates = () => {
  const ratesheet =
    JSON.parse(sessionStorage.getItem("selectedRateSheet")) || {};
  const toast = useRef(null);

  const [roomTariff, setRoomTariff] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 10,
    total_items: 0,
    total_pages: 0,
  });
  const [roomDetail, setRoomDetail] = useState(null);
  const [occupancy, setOccupancy] = useState(null);
  const [validFrom, setValidFrom] = useState(null);
  const [validTo, setValidTo] = useState(null);
  const [prevValidFrom, setPrevValidFrom] = useState(null);
  const [prevValidTo, setPrevValidTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [duplicateRow, setDuplicateRow] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDuplicateDialog, setOpenDuplicateDialog] = useState(false);
  const [openAutoInput, setOpenAutoInput] = useState(false);
  const [openRateReport, setOpenRateReport] = useState(false);

  // Additional filter states for pagination support
  const [filterTariffType, setFilterTariffType] = useState(null);
  const [filterClientCategory, setFilterClientCategory] = useState(null);
  const [filterMinAdultRate, setFilterMinAdultRate] = useState("");
  const [filterMaxAdultRate, setFilterMaxAdultRate] = useState("");
  const [filterMinTeenRate, setFilterMinTeenRate] = useState("");
  const [filterMaxTeenRate, setFilterMaxTeenRate] = useState("");
  const [filterMinChildRate, setFilterMinChildRate] = useState("");
  const [filterMaxChildRate, setFilterMaxChildRate] = useState("");
  const [filterCurrency, setFilterCurrency] = useState(null);

  const items = [
    {
      label: "Auto Input",
      icon: <FileUploadOutlinedIcon />,
      command: () => {
        setOpenAutoInput(true);
      },
    },
    {
      label: "Rate Report",
      icon: <AssessmentOutlinedIcon />,
      command: () => {
        setOpenRateReport(true);
      },
    },
  ];

  const fetchRoomTariffs = useCallback(
    async (controller, page = 1) => {
      setLoading(true);
      try {
        const params = {
          RateSheetId: ratesheet.RateSheetId,
          page: page,
          page_size: pagination.page_size,
          RoomDetailId: roomDetail,
          OccupancyId: occupancy,
          ValidFrom: de_formatDate(validFrom),
          ValidTo: de_formatDate(validTo),
        };

        // Add additional filters
        if (filterTariffType) params.FilterTariffType = filterTariffType;
        if (filterClientCategory)
          params.FilterClientCategory = filterClientCategory;
        if (filterMinAdultRate) params.FilterMinAdultRate = filterMinAdultRate;
        if (filterMaxAdultRate) params.FilterMaxAdultRate = filterMaxAdultRate;
        if (filterMinTeenRate) params.FilterMinTeenRate = filterMinTeenRate;
        if (filterMaxTeenRate) params.FilterMaxTeenRate = filterMaxTeenRate;
        if (filterMinChildRate) params.FilterMinChildRate = filterMinChildRate;
        if (filterMaxChildRate) params.FilterMaxChildRate = filterMaxChildRate;
        if (filterCurrency) params.FilterCurrency = filterCurrency;

        const response = await axiosInstance.get(`/accom/RoomTariff`, {
          params,
          signal: controller.signal,
        });
        setRoomTariff(response.data.room_tariffs);
        setPagination(response.data.pagination);
        setLoading(false);
      } catch (err) {
        console.log(err);
        if (err.code !== "ERR_CANCELED") {
          showToast(toast, "error", "Error", `Error to fetch tariff: ${err}`);
          setLoading(false);
        }
      }
    },
    [
      ratesheet.RateSheetId,
      pagination.page_size,
      roomDetail,
      occupancy,
      validFrom,
      validTo,
      filterTariffType,
      filterClientCategory,
      filterMinAdultRate,
      filterMaxAdultRate,
      filterMinTeenRate,
      filterMaxTeenRate,
      filterMinChildRate,
      filterMaxChildRate,
      filterCurrency,
    ]
  );

  const fetchTariff = async (roomTariffId) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/accom/RoomTariff`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
          RoomTariffId: roomTariffId,
        },
      });
      setEditRow(response.data.room_tariff);
      setOpenEditDialog(true);
      setLoading(false);
    } catch (err) {
      console.log(err);
      if (err.code !== "ERR_CANCELED") {
        showToast(toast, "error", "Error", `Error to fetch tariff: ${err}`);
        setLoading(false);
      }
    }
  };

  const fetchTariffForDuplicate = async (roomTariffId) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/accom/RoomTariff`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
          RoomTariffId: roomTariffId,
        },
      });
      setDuplicateRow(response.data.room_tariff);
      setOpenDuplicateDialog(true);
      setLoading(false);
    } catch (err) {
      console.log(err);
      if (err.code !== "ERR_CANCELED") {
        showToast(
          toast,
          "error",
          "Error",
          `Error to fetch tariff for duplicate: ${err}`
        );
        setLoading(false);
      }
    }
  };

  const fetchRoomTariffForm = useCallback(async () => {
    try {
      const response = await axiosInstance.get(`/accom/RoomTariffForm`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
        },
      });
      if (response.status === 200) {
        setForm(response.data.form);
      }
    } catch (err) {
      console.log(err);
      showToast(
        toast,
        "error",
        "Error",
        `Error to fetch room tariff form: ${err}`
      );
    }
  }, [ratesheet.RateSheetId, toast]);

  // Handle page change
  const handlePageChange = (newPage) => {
    const controller = new AbortController();
    fetchRoomTariffs(controller, newPage);
    return () => {
      controller.abort();
    };
  };

  // Handle duplicate action
  const handleDuplicate = (roomTariffId) => {
    fetchTariffForDuplicate(roomTariffId);
  };

  // Clear all filters
  const clearFilters = () => {
    setRoomDetail(null);
    setOccupancy(null);
    setValidFrom(null);
    setValidTo(null);
    setFilterTariffType(null);
    setFilterClientCategory(null);
    setFilterMinAdultRate("");
    setFilterMaxAdultRate("");
    setFilterMinTeenRate("");
    setFilterMaxTeenRate("");
    setFilterMinChildRate("");
    setFilterMaxChildRate("");
    setFilterCurrency(null);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchRoomTariffs(controller, 1); // Reset to page 1 when basic filters change
    return () => {
      controller.abort();
    };
  }, [ratesheet.RateSheetId, roomDetail, occupancy, fetchRoomTariffs]);

  useEffect(() => {
    if (validFrom !== prevValidFrom && validTo !== prevValidTo) {
      setPrevValidFrom(validFrom);
      setPrevValidTo(validTo);

      const controller = new AbortController();
      fetchRoomTariffs(controller, 1); // Reset to page 1 when dates change
      return () => {
        controller.abort();
      };
    }
  }, [validFrom, validTo, prevValidFrom, prevValidTo, fetchRoomTariffs]);

  useEffect(() => {
    fetchRoomTariffForm();
  }, [fetchRoomTariffForm]);

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Hotel Rates</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <SplitButton
          label="CREATE A ROOM TARIFF"
          icon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          model={items}
          disabled={form === null}
          style={{
            marginLeft: "auto",
            height: "2.5rem",
            backgroundColor: colors.primary,
          }}
        />
      </Box>
      <RoomTariff
        data={roomTariff}
        loading={loading}
        setLoading={setLoading}
        fetchTariff={fetchTariff}
        fetchRoomTariffs={fetchRoomTariffs}
        showToast={showToast}
        toast={toast}
        form={form}
        pagination={pagination}
        onPageChange={handlePageChange}
        onDuplicate={handleDuplicate}
        clearFilters={clearFilters}
        // Basic filter props
        setRoomDetail={setRoomDetail}
        setOccupancy={setOccupancy}
        roomDetail={roomDetail}
        occupancy={occupancy}
        validFrom={validFrom}
        validTo={validTo}
        setValidFrom={setValidFrom}
        setValidTo={setValidTo}
        // Additional filter props
        filterTariffType={filterTariffType}
        setFilterTariffType={setFilterTariffType}
        filterClientCategory={filterClientCategory}
        setFilterClientCategory={setFilterClientCategory}
        filterMinAdultRate={filterMinAdultRate}
        setFilterMinAdultRate={setFilterMinAdultRate}
        filterMaxAdultRate={filterMaxAdultRate}
        setFilterMaxAdultRate={setFilterMaxAdultRate}
        filterMinTeenRate={filterMinTeenRate}
        setFilterMinTeenRate={setFilterMinTeenRate}
        filterMaxTeenRate={filterMaxTeenRate}
        setFilterMaxTeenRate={setFilterMaxTeenRate}
        filterMinChildRate={filterMinChildRate}
        setFilterMinChildRate={setFilterMinChildRate}
        filterMaxChildRate={filterMaxChildRate}
        setFilterMaxChildRate={setFilterMaxChildRate}
        filterCurrency={filterCurrency}
        setFilterCurrency={setFilterCurrency}
      />
      {openDialog && (
        <AddRoomTariff
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          form={form}
          showToast={showToast}
          toast={toast}
          fetchRoomTariffs={fetchRoomTariffs}
        />
      )}
      {openEditDialog && (
        <EditRoomTariff
          open={openEditDialog}
          handleClose={() => setOpenEditDialog(false)}
          form={form}
          showToast={showToast}
          toast={toast}
          fetchRoomTariffs={fetchRoomTariffs}
          editRow={editRow}
        />
      )}
      {openDuplicateDialog && (
        <DuplicateRoomTariff
          open={openDuplicateDialog}
          handleClose={() => setOpenDuplicateDialog(false)}
          form={form}
          showToast={showToast}
          toast={toast}
          fetchRoomTariffs={fetchRoomTariffs}
          editRow={duplicateRow}
        />
      )}
      <AutoInput
        open={openAutoInput}
        handleClose={() => setOpenAutoInput(false)}
        showToast={showToast}
        toast={toast}
        fetchRoomTariffs={fetchRoomTariffs}
      />
      <RateReport
        ratesheet={ratesheet}
        open={openRateReport}
        handleClose={() => setOpenRateReport(false)}
        showToast={showToast}
        toast={toast}
        fetchRoomTariffs={fetchRoomTariffs}
      />
    </Box>
  );
};

export default HotelRates;
