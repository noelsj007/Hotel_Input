/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  IconButton,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
} from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Paginator } from "primereact/paginator";

import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import DialogPeriodList from "../../Accom Mini Components/DialogPeriodList";
import RatesDisplay from "./RatesDisplay";

import { formatDate } from "../../../../Helper";
import { colors } from "../../../../Const";

export default function SharingSupplementTable({
  data,
  loading,
  setLoading,
  fetchSharingSupplements,
  showToast,
  toast,
  setEditRow,
  setEditDialog,
  setDuplicateRow,
  setDuplicateDialog,
  form,
  pagination,
  onPageChange,
  filterValidFrom,
  filterValidTo,
  filterRoomDetail,
  filterOccupancy,
  setFilterValidFrom,
  setFilterValidTo,
  setFilterRoomDetail,
  setFilterOccupancy,
}) {
  const MAX_CHIP_DISPLAY = 3;

  const [dialogContent, setDialogContent] = useState({ type: "", details: [] });
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogPeriods, setOpenDialogPeriods] = useState(false);
  const [periods, setPeriods] = useState([]);
  const [filters, setFilters] = useState(null);

  const roomOptions = (form?.room_detail?.options || []).map((room) => ({
    label: room.label,
    value: room.value,
  }));
  const mealPlanOptions = (form?.base_meal_plan?.options || []).map((meal) => ({
    label: meal.label,
    value: meal.value,
  }));
  const occupancyOptions = (form?.occupancies?.options || []).map((occ) => ({
    label: occ.label,
    value: occ.value,
  }));

  useEffect(() => {
    if (!filters) {
      setFilters({
        MealPlan: { value: null, matchMode: FilterMatchMode.CUSTOM },
        RoomDetail: { value: null, matchMode: FilterMatchMode.CUSTOM },
        Occupancy: { value: null, matchMode: FilterMatchMode.CUSTOM },
        Validity: { value: null, matchMode: FilterMatchMode.CUSTOM },
      });
    }
  }, [filters]);

  const handleShowDetails = (type, details) => {
    setDialogContent({ type, details });
    setOpenDialog(true);
  };

  const handleShowPeriods = (validities) => {
    setOpenDialogPeriods(true);
    setPeriods(validities);
  };

  const confirmDelete = (row) =>
    confirmDialog({
      message: "Are you sure you want to delete this Sharing Supplement?",
      header: "Confirm Deletion",
      icon: "pi pi-exclamation-triangle",
      accept: () => handleDelete(row),
    });

  const handleDelete = async (rowData) => {
    try {
      setLoading(true);
      const response = await axiosInstance.delete(
        `/accom/SharingSupplement?SharingSupplementId=${rowData.SharingSupplementId}`
      );
      if (response.status === 200) {
        await fetchSharingSupplements(1);
        showToast(toast, "success", "Success", "Sharing Supplement Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      showToast(toast, "error", "Error", error.message || String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (row) => {
    setEditRow(row);
    setEditDialog(true);
  };

  const handleDuplicate = (row) => {
    setDuplicateRow(row);
    setDuplicateDialog(true);
  };

  // Handle pagination change
  const handlePageChange = (event) => {
    onPageChange(event.page + 1); // Convert from 0-based to 1-based
  };

  const roomTemplate = (rowData) => {
    const roomDetailName = rowData.RoomDetail.map(
      (room) => room.RoomDetailName
    );
    const displayRooms = roomDetailName.slice(0, MAX_CHIP_DISPLAY);
    const remainingRoomCount = roomDetailName.length - displayRooms.length;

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
            onClick={() => handleShowDetails("Room", roomDetailName)}
            color="primary"
            size="small"
            variant="outlined"
          />
        )}
      </>
    );
  };

  const occupancyTemplate = (rowData) => {
    const occupancyNames = rowData.Occupancy.map((occ) => occ.OccupancyName);
    const displayOccupancy = occupancyNames.slice(0, MAX_CHIP_DISPLAY);
    const remainingOccupancyCount =
      occupancyNames.length - displayOccupancy.length;

    return (
      <>
        {displayOccupancy.map((occ, index) => (
          <Chip
            key={index}
            label={occ}
            style={{ marginRight: 5, marginBottom: 5 }}
            variant="outlined"
            size="small"
          />
        ))}
        {remainingOccupancyCount > 0 && (
          <Chip
            label={`+${remainingOccupancyCount} more`}
            style={{
              marginRight: 5,
              marginBottom: 5,
              backgroundColor: colors.primary,
              color: colors.third,
            }}
            onClick={() => handleShowDetails("Occupancy", occupancyNames)}
            color="primary"
            size="small"
            variant="outlined"
          />
        )}
      </>
    );
  };

  const validityTemplate = (rowData) => {
    const validities = rowData.Validity || [];
    const displayValidities = validities.slice(0, MAX_CHIP_DISPLAY);
    const remainingValiditiesCount =
      validities.length - displayValidities.length;

    return (
      <>
        {displayValidities.map((validity, index) => (
          <Chip
            key={index}
            label={`${formatDate(validity.ValidFrom)} - ${formatDate(
              validity.ValidTo
            )}`}
            style={{ marginRight: 5, marginBottom: 5 }}
            variant="outlined"
            size="small"
          />
        ))}
        {remainingValiditiesCount > 0 && (
          <Chip
            label={`+${remainingValiditiesCount} more`}
            style={{
              marginRight: 5,
              marginBottom: 5,
              backgroundColor: colors.primary,
              color: "#fff",
              cursor: "pointer",
            }}
            variant="outlined"
            size="small"
            onClick={() => handleShowPeriods(validities)}
          />
        )}
      </>
    );
  };

  // Individual rate templates (simplified - no expansion buttons)
  const adultClaimTemplate = (rowData) => {
    const rates = rowData.Rates || [];
    if (rates.length === 0) return <span style={{ color: "#999" }}>-</span>;

    const firstRate = rates[0];
    return <span>{parseFloat(firstRate.ClaimAdultRate || 0).toFixed(2)}</span>;
  };

  const teenClaimTemplate = (rowData) => {
    const rates = rowData.Rates || [];
    if (rates.length === 0) return <span style={{ color: "#999" }}>-</span>;

    const firstRate = rates[0];
    return <span>{parseFloat(firstRate.ClaimTeenRate || 0).toFixed(2)}</span>;
  };

  const childClaimTemplate = (rowData) => {
    const rates = rowData.Rates || [];
    if (rates.length === 0) return <span style={{ color: "#999" }}>-</span>;

    const firstRate = rates[0];
    return <span>{parseFloat(firstRate.ClaimChildRate || 0).toFixed(2)}</span>;
  };

  const infantClaimTemplate = (rowData) => {
    const rates = rowData.Rates || [];
    if (rates.length === 0) return <span style={{ color: "#999" }}>-</span>;

    const firstRate = rates[0];
    return <span>{parseFloat(firstRate.ClaimInfantRate || 0).toFixed(2)}</span>;
  };

  // More rates template - shows +X button if there are additional rates
  const moreRatesTemplate = (rowData) => {
    const rates = rowData.Rates || [];
    if (rates.length <= 1) return null;

    return (
      <RatesDisplay rates={rates} supplementId={rowData.SharingSupplementId} />
    );
  };

  const renderRoomDetailFilter = () => (
    <Dropdown
      value={filterRoomDetail}
      options={roomOptions}
      onChange={(e) => setFilterRoomDetail(e.value)}
      placeholder="Choose a Room"
      showClear
      className="p-column-filter"
      disabled={roomOptions.length === 0}
    />
  );

  const renderOccupancyFilter = () => (
    <Dropdown
      value={filterOccupancy}
      options={occupancyOptions}
      onChange={(e) => setFilterOccupancy(e.value)}
      placeholder="Choose an Occupancy"
      showClear
      className="p-column-filter"
      disabled={occupancyOptions.length === 0}
    />
  );

  const renderValidityFilter = (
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

  return (
    <Box>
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

      <DialogPeriodList
        openDialog={openDialogPeriods}
        handleCloseDialog={() => setOpenDialogPeriods(false)}
        selectedValidities={periods}
      />

      {/* DataTable WITHOUT built-in pagination */}
      <DataTable
        value={data}
        loading={loading}
        size="small"
        emptyMessage="No supplements found"
        rowHover
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
      >
        <Column
          field="MealPlan.MealPlanName"
          header="Base Meal Plan"
          style={{ width: "10%" }}
          filter
          filterField="MealPlan"
          filterElement={(options) => (
            <Dropdown
              value={options.value}
              options={mealPlanOptions}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  MealPlan: { ...prev.MealPlan, value: e.value },
                }))
              }
              placeholder="Choose a Meal Plan"
              className="p-column-filter"
              showClear
              disabled={mealPlanOptions.length === 0}
            />
          )}
          filterFunction={(value, filter) =>
            !filter || value?.MealPlanId === filter
          }
          showFilterMenu={false}
        />

        <Column
          header="Room Details"
          body={roomTemplate}
          style={{ width: "10%" }}
          filter
          filterField="RoomDetail"
          filterElement={renderRoomDetailFilter}
          filterFunction={(value, filter) =>
            !filter || value?.some((room) => room.RoomDetailId === filter)
          }
          showFilterMenu={false}
        />

        <Column
          header="Occupancies"
          body={occupancyTemplate}
          style={{ width: "10%" }}
          filter
          filterField="Occupancy"
          filterElement={renderOccupancyFilter}
          filterFunction={(value, filter) =>
            !filter || value?.some((occ) => occ.OccupancyId === filter)
          }
          showFilterMenu={false}
        />

        <Column
          header="Validity"
          body={validityTemplate}
          style={{ width: "10%" }}
          filter
          filterElement={renderValidityFilter}
          showFilterMenu={false}
        />

        <Column
          header="Adult Claim"
          body={adultClaimTemplate}
          style={{ width: "10%" }}
        />

        <Column
          header="Teen Claim"
          body={teenClaimTemplate}
          style={{ width: "10%" }}
        />

        <Column
          header="Child Claim"
          body={childClaimTemplate}
          style={{ width: "10%" }}
        />

        <Column
          header="Infant Claim"
          body={infantClaimTemplate}
          style={{ width: "10%" }}
        />

        <Column
          header="More Rates"
          body={moreRatesTemplate}
          style={{ width: "10%" }}
        />

        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton
              onClick={() => handleDuplicate(rowData)}
              sx={{ color: colors.primary }}
              loading={loading}
            >
              <ContentCopyIcon />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton
              onClick={() => handleEdit(rowData)}
              sx={{ color: colors.primary }}
              loading={loading}
            >
              <EditIcon />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton onClick={() => confirmDelete(rowData)}>
              <DeleteIcon sx={{ color: colors.alert }} />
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
        />
      )}

      <ConfirmDialog />
    </Box>
  );
}
