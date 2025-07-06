/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Paginator } from "primereact/paginator";

import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import {
  Box,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

import { colors } from "../../../../Const";
import { formatDate } from "../../../../Helper";

const CancellationPolicy = ({
  data,
  loading,
  setLoading,
  setOpenEditDialog,
  setEditRow,
  fetchCancellationPolicy,
  toast,
  showToast,
  formLoading,
  form,
  pagination,
  onPageChange,
  // Filter props
  filterValidFrom,
  filterValidTo,
  filterMeasureType,
  filterRoomType,
  filterFromValue,
  filterToValue,
  setFilterValidFrom,
  setFilterValidTo,
  setFilterMeasureType,
  setFilterRoomType,
  setFilterFromValue,
  setFilterToValue,
}) => {
  const MAX_CHIP_DISPLAY = 2;
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogContent, setDialogContent] = useState({ type: "", details: [] });
  const [filters, setFilters] = useState(null);

  const measureOptions = [
    { label: "Days Range", value: "DAYSRANGE" },
    { label: "Date Range", value: "DATERANGE" },
    { label: "No Show", value: "NOSHOW" },
    { label: "Unexpected Departure", value: "UNEXPECTEDDEPT" },
    { label: "Number of Days", value: "NODAYS" },
  ];

  const roomTypeOptions = (form?.roomtype?.options || []).map((room) => ({
    label: room.label,
    value: room.value,
  }));

  const fromTemplate = (rowData) => {
    switch (rowData.Measure) {
      case "DAYSRANGE":
        return rowData.DayFrom;
      case "DATERANGE":
        return formatDate(rowData.DateFrom);
      case "UNEXPECTEDDEPT":
        return "Unexpected Departure";
      case "NOSHOW":
        return "No Show";
      case "NODAYS":
        return "";
      default:
        return "";
    }
  };

  const toTemplate = (rowData) => {
    switch (rowData.Measure) {
      case "DAYSRANGE":
        return rowData.DayTo;
      case "DATERANGE":
        return formatDate(rowData.DateTo);
      case "UNEXPECTEDDEPT":
        return "Unexpected Departure";
      case "NOSHOW":
        return "No Show";
      case "NODAYS":
        return rowData.NumberOfDay;
      default:
        return "";
    }
  };

  // Create options for From and To dropdowns based on the data
  const fromOptions = React.useMemo(() => {
    const options = new Set();
    data.forEach((item) => {
      const fromValue = fromTemplate(item);
      if (fromValue && fromValue !== "" && fromValue !== "-") {
        options.add(fromValue);
      }
    });
    return Array.from(options)
      .map((option) => ({
        label: option.toString(),
        value: option.toString(),
      }))
      .sort((a, b) => {
        // Sort numerically if both are numbers, otherwise alphabetically
        const aNum = parseInt(a.value);
        const bNum = parseInt(b.value);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return aNum - bNum;
        }
        return a.label.localeCompare(b.label);
      });
  }, [data]);

  const toOptions = React.useMemo(() => {
    const options = new Set();
    data.forEach((item) => {
      const toValue = toTemplate(item);
      if (toValue && toValue !== "" && toValue !== "-") {
        options.add(toValue);
      }
    });
    return Array.from(options)
      .map((option) => ({
        label: option.toString(),
        value: option.toString(),
      }))
      .sort((a, b) => {
        // Sort numerically if both are numbers, otherwise alphabetically
        const aNum = parseInt(a.value);
        const bNum = parseInt(b.value);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return aNum - bNum;
        }
        return a.label.localeCompare(b.label);
      });
  }, [data]);

  useEffect(() => {
    if (!filters) {
      setFilters({
        Value: { value: null, matchMode: FilterMatchMode.EQUALS },
        Measure: { value: null, matchMode: FilterMatchMode.EQUALS },
        Description: { value: null, matchMode: FilterMatchMode.CONTAINS },
        From: { value: null, matchMode: FilterMatchMode.CONTAINS },
        To: { value: null, matchMode: FilterMatchMode.CONTAINS },
      });
    }
  }, [filters]);

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this Cancellation Policy ?",
      header: "Confirm Deletion",
      icon: <WarningAmberOutlinedIcon />,
      accept: () => handleDeleteCancellation(rowData),
    });
  };

  const handleDeleteCancellation = async (row) => {
    setLoading(true);
    try {
      const response = await axiosInstance.delete("/accom/CancellationPolicy", {
        params: { CancellationPolicyId: row },
      });
      if (response.status === 200) {
        const controller = new AbortController();
        await fetchCancellationPolicy(controller);
        showToast(toast, "success", "Success", "Cancellation Policy Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCancellation = async (cancellationPolicy) => {
    setOpenEditDialog(true);
    setEditRow(cancellationPolicy);
  };

  // Handle pagination change
  const handlePageChange = (event) => {
    onPageChange(event.page + 1); // Convert from 0-based to 1-based
  };

  const renderDescription = (description, maxChar) => {
    if (!description) return "-";

    const truncated =
      description.length > maxChar
        ? `${description.substring(0, maxChar)} ...`
        : description;

    return (
      <Tooltip title={description} arrow>
        {truncated}
      </Tooltip>
    );
  };

  const handleShowDetails = (type, details) => {
    setDialogContent({ type, details });
    setOpenDialog(true);
  };

  const roomTypesTemplate = (rowData) => {
    const roomTypeNames = rowData.RoomTypes.map((room) => room.RoomTypeName);
    const displayRooms = roomTypeNames.slice(0, MAX_CHIP_DISPLAY);
    const remainingRoomCount = roomTypeNames.length - displayRooms.length;

    return (
      <>
        {displayRooms.map((room, index) => (
          <Chip
            key={index}
            label={room}
            style={{ marginRight: 5, marginBottom: 5 }}
            variant="outlined"
            size="small"
          />
        ))}
        {remainingRoomCount > 0 && (
          <Chip
            label={`+${remainingRoomCount} more`}
            style={{
              marginRight: 5,
              marginBottom: 5,
              backgroundColor: colors.primary,
              color: colors.third,
            }}
            onClick={() => handleShowDetails("Room Types", roomTypeNames)}
            color="primary"
            size="small"
            variant="outlined"
          />
        )}
      </>
    );
  };

  const renderDialog = () => {
    return (
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{`${dialogContent.type}`}</DialogTitle>
        <DialogContent>
          <ul>
            {dialogContent.details.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const renderMeasureFilter = (
    <Dropdown
      value={filterMeasureType}
      options={measureOptions}
      onChange={(e) => setFilterMeasureType(e.value)}
      placeholder="Choose a Measure Type"
      showClear
    />
  );

  const renderRoomTypeFilter = (
    <Dropdown
      value={filterRoomType}
      options={roomTypeOptions}
      onChange={(e) => setFilterRoomType(e.value)}
      placeholder="Choose a Room Type"
      showClear
    />
  );

  const renderPeriodFilter = (
    <Box>
      <Calendar
        value={filterValidFrom}
        onChange={(e) => setFilterValidFrom(e.value)}
        dateFormat="dd/mm/yy"
        placeholder="From"
        showButtonBar
      />
      <Calendar
        value={filterValidTo}
        onChange={(e) => setFilterValidTo(e.value)}
        dateFormat="dd/mm/yy"
        placeholder="To"
        showButtonBar
      />
    </Box>
  );

  const renderFromFilter = (
    <Dropdown
      value={filterFromValue}
      options={fromOptions}
      onChange={(e) => setFilterFromValue(e.value)}
      placeholder="Choose From Value"
      showClear
    />
  );

  const renderToFilter = (
    <Dropdown
      value={filterToValue}
      options={toOptions}
      onChange={(e) => setFilterToValue(e.value)}
      placeholder="Choose To Value"
      showClear
    />
  );

  return (
    <Box>
      <ConfirmDialog />
      {renderDialog()}

      {/* DataTable WITHOUT built-in pagination */}
      <DataTable
        value={data}
        loading={loading}
        size="small"
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
        emptyMessage="No cancellation policies found"
      >
        <Column
          header="Room Types"
          body={roomTypesTemplate}
          style={{ width: "20%" }}
          filter
          filterElement={renderRoomTypeFilter}
          showFilterMenu={false}
        />
        <Column
          header="Valid From - Valid To"
          body={(row) =>
            `${formatDate(row.ValidFrom)} - ${formatDate(row.ValidTo)}`
          }
          style={{ width: "15%" }}
          filter
          filterElement={renderPeriodFilter}
          showFilterMenu={false}
        />
        <Column
          field="From"
          header="From"
          body={fromTemplate}
          style={{ minWidth: "10%" }}
          filter
          filterElement={renderFromFilter}
          showFilterMenu={false}
        />
        <Column
          field="To"
          header="To"
          body={toTemplate}
          style={{ minWidth: "10%" }}
          filter
          filterElement={renderToFilter}
          showFilterMenu={false}
        />
        <Column
          field="Measure"
          header="Measure Type"
          style={{ width: "10%" }}
          filter
          filterElement={renderMeasureFilter}
          showFilterMenu={false}
        />
        <Column
          field="Value"
          header="Value"
          style={{ width: "8%" }}
          filter
          showFilterMenu={false}
          filterPlaceholder="Enter Value"
        />
        <Column
          field="Description"
          header="Description"
          style={{ width: "25%" }}
          body={(rowData) => renderDescription(rowData.Description, 200)}
          filter
          showFilterMenu={false}
          filterPlaceholder="Search Description"
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton
              onClick={() => handleEditCancellation(rowData)}
              disabled={formLoading}
              title="Edit Cancellation Policy"
            >
              <EditOutlinedIcon sx={{ color: colors.primary }} />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton
              onClick={() => confirmDelete(rowData.CancellationPolicyId)}
              title="Delete Cancellation Policy"
            >
              <DeleteOutlinedIcon sx={{ color: colors.alert }} />
            </IconButton>
          )}
        />
      </DataTable>

      {/* Server-side pagination */}
      {pagination && pagination.total_pages > 1 && (
        <Paginator
          first={(pagination.page - 1) * pagination.page_size}
          rows={pagination.page_size}
          totalRecords={pagination.total_items}
          onPageChange={handlePageChange}
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
        />
      )}
    </Box>
  );
};

export default CancellationPolicy;
