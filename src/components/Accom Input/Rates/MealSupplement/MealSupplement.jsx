/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Chip, IconButton } from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import DialogPeriodList from "../../Accom Mini Components/DialogPeriodList";

import { colors } from "../../../../Const";
import { formatDate } from "../../../../Helper";

const MAX_CHIP_DISPLAY = 3;

const MealSupplement = ({
  data,
  loading,
  setLoading,
  setOpenEditDialog,
  setEditRow,
  fetchMealSupplement,
  showToast,
  toast,
  form,
  // Filter props - frontend handles meal plan, type, web
  filterMealPlan,
  setFilterMealPlan,
  filterIsVilla,
  setFilterIsVilla,
  filterValidFrom,
  setFilterValidFrom,
  filterValidTo,
  setFilterValidTo,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedValidities, setSelectedValidities] = useState([]);
  const [filters, setFilters] = useState(null);
  const [filteredData, setFilteredData] = useState(data);

  // Get options from form data
  const mealPlanOptions = (form?.plan?.options || []).map((plan) => ({
    label: plan.label,
    value: plan.value,
  }));

  const villaOptions = [
    { label: "Room", value: false },
    { label: "Villa", value: true },
  ];

  const webOptions = [
    { label: "Web", value: true },
    { label: "Not Web", value: false },
  ];

  const currencyOptions = (form?.currency_claim?.options || []).map((cur) => ({
    label: cur.label,
    value: cur.value,
  }));

  useEffect(() => {
    if (!filters) {
      setFilters({
        ClaimAdultRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimTeenRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimChildRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimInfantRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        IsVilla: { value: null, matchMode: FilterMatchMode.EQUALS },
        IsWeb: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimCurrency: { value: null, matchMode: FilterMatchMode.EQUALS },
      });
    }
  }, [filters]);

  // Client-side filtering effect (no date filtering)
  useEffect(() => {
    let filtered = [...data];

    // Filter by meal plan
    if (filterMealPlan) {
      filtered = filtered.filter(
        (item) => item.MealPlan && item.MealPlan.MealPlanId === filterMealPlan
      );
    }

    // Filter by villa type
    if (filterIsVilla !== null && filterIsVilla !== undefined) {
      filtered = filtered.filter((item) => item.IsVilla === filterIsVilla);
    }

    setFilteredData(filtered);
  }, [data, filterMealPlan, filterIsVilla]);

  const handleDelete = async (rowData) => {
    try {
      setLoading(true);
      const response = await axiosInstance.delete(
        `/accom/MealSupplement?MealSupplementId=${rowData.MealSupplementId}`
      );
      if (response.status === 200) {
        fetchMealSupplement();
        showToast(toast, "success", "Success", "Meal Supplement Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      showToast(toast, "error", "Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (rowData) => {
    setEditRow(rowData);
    setOpenEditDialog(true);
  };

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this meal supplement?",
      header: "Confirm Deletion",
      icon: <WarningAmberOutlinedIcon />,
      accept: () => handleDelete(rowData),
    });
  };

  const validityFormatter = (rowData) => {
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
            onClick={() => handleOpenDialog(validities)}
          />
        )}
      </>
    );
  };

  const handleOpenDialog = (validities) => {
    setSelectedValidities(validities);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedValidities([]);
  };

  // Filter elements - frontend only handles meal plan, type, and web
  const renderMealPlanFilter = (
    <Dropdown
      value={filterMealPlan}
      options={mealPlanOptions}
      onChange={(e) => setFilterMealPlan(e.value)}
      placeholder="Choose a Meal Plan"
      showClear
    />
  );

  const renderVillaFilter = (
    <Dropdown
      value={filterIsVilla}
      options={villaOptions}
      onChange={(e) => setFilterIsVilla(e.value)}
      placeholder="Choose Type"
      showClear
    />
  );

  const renderWebFilter = (field) => (
    <Dropdown
      value={filters?.[field]?.value || null}
      options={webOptions}
      onChange={(e) => {
        const value = e.value;
        setFilters((prevFilters) => ({
          ...prevFilters,
          [field]: { value, matchMode: FilterMatchMode.EQUALS },
        }));
      }}
      placeholder="Choose Web Status"
      showClear
    />
  );

  const renderCurrencyFilter = (field) => (
    <Dropdown
      value={filters?.[field]?.value || null}
      options={currencyOptions}
      onChange={(e) => {
        const value = e.value;
        setFilters((prevFilters) => ({
          ...prevFilters,
          [field]: { value, matchMode: FilterMatchMode.EQUALS },
        }));
      }}
      placeholder="Choose Currency"
      showClear
    />
  );

  // PERIOD FILTER: Dual calendar, stacked vertically, no icon
  const renderPeriodFilter = (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      <Calendar
        value={filterValidFrom}
        onChange={(e) => setFilterValidFrom(e.value)}
        placeholder="Valid From"
        dateFormat="dd/mm/yy"
        maxDate={filterValidTo || undefined}
        style={{ width: 120 }}
        showButtonBar
      />
      <Calendar
        value={filterValidTo}
        onChange={(e) => setFilterValidTo(e.value)}
        placeholder="Valid To"
        dateFormat="dd/mm/yy"
        minDate={filterValidFrom || undefined}
        style={{ width: 120 }}
        showButtonBar
      />
    </Box>
  );

  return (
    <Box>
      <DataTable
        value={filteredData}
        loading={loading}
        paginator
        rows={10}
        size="small"
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
      >
        <Column
          field="MealPlan.MealPlanName"
          header="Meal Plan"
          style={{ width: "15%" }}
          filter
          filterElement={renderMealPlanFilter}
          showFilterMenu={false}
        />
        <Column
          body={validityFormatter}
          header="Period"
          style={{ width: "20%" }}
          filter
          filterElement={renderPeriodFilter}
          showFilterMenu={false}
        />
        <Column
          field="ClaimAdultRate"
          header="Claim Adult"
          style={{ width: "10%" }}
          filter
          showFilterMenu={false}
          filterPlaceholder="Adult Rate"
        />
        <Column
          field="ClaimTeenRate"
          header="Claim Teen"
          style={{ width: "10%" }}
          filter
          showFilterMenu={false}
          filterPlaceholder="Teen Rate"
        />
        <Column
          field="ClaimChildRate"
          header="Claim Child"
          style={{ width: "10%" }}
          filter
          showFilterMenu={false}
          filterPlaceholder="Child Rate"
        />
        <Column
          field="ClaimInfantRate"
          header="Claim Infant"
          style={{ width: "10%" }}
          filter
          showFilterMenu={false}
          filterPlaceholder="Infant Rate"
        />
        <Column
          field="ClaimCurrency"
          header="Currency"
          style={{ width: "8%" }}
          filter
          filterElement={renderCurrencyFilter("ClaimCurrency")}
          showFilterMenu={false}
        />
        <Column
          field="IsVilla"
          header="Type"
          style={{ width: "8%" }}
          filter
          filterElement={renderVillaFilter}
          showFilterMenu={false}
          body={(rowData) => <span>{rowData.IsVilla ? "Villa" : "Room"}</span>}
        />
        <Column
          field="IsWeb"
          header="Web"
          style={{ width: "8%" }}
          filter
          filterElement={renderWebFilter("IsWeb")}
          showFilterMenu={false}
          body={(rowData) => <span>{rowData.IsWeb ? "Web" : "Not Web"}</span>}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <Box sx={{ display: "flex", gap: 1 }}>
              <IconButton
                size="small"
                onClick={() => handleEdit(rowData)}
                title="Edit Meal Supplement"
              >
                <EditOutlinedIcon sx={{ color: colors.primary }} />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => confirmDelete(rowData)}
                title="Delete Meal Supplement"
              >
                <DeleteOutlinedIcon sx={{ color: colors.alert }} />
              </IconButton>
            </Box>
          )}
        />
      </DataTable>
      {openDialog && (
        <DialogPeriodList
          openDialog={openDialog}
          handleCloseDialog={handleCloseDialog}
          selectedValidities={selectedValidities}
        />
      )}
      <ConfirmDialog />
    </Box>
  );
};

export default MealSupplement;
