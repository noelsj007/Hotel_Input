/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Box, Chip, IconButton } from "@mui/material";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { FilterMatchMode } from "primereact/api";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

import { colors } from "../../../../Const";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

const MandatorySupplement = ({
  data,
  setOpenEditDialog,
  setEditRowData,
  toast,
  showToast,
  refreshData,
  loading,
  form,
  // Filter state props
  filterDateFrom,
  filterDateTo,
  filterCategory,
  filterMealPlan,
  setFilterDateFrom,
  setFilterDateTo,
  setFilterCategory,
  setFilterMealPlan,
}) => {
  const [filters, setFilters] = useState(null);

  // Extract options from form data
  const categoryOptions = (form?.mandatory_category?.options || []).map(
    (cat) => ({
      label: cat.label,
      value: cat.value,
    })
  );

  const mealPlanOptions = (form?.meal_plan?.options || []).map((meal) => ({
    label: meal.label,
    value: meal.value,
  }));

  useEffect(() => {
    if (!filters) {
      setFilters({
        "MandatoryCategory.MandatoryCategoryName": {
          value: null,
          matchMode: FilterMatchMode.EQUALS,
        },
        MealPlan: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimAdultRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimTeenRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimChildRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimInfantRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ExcludeMeal: { value: null, matchMode: FilterMatchMode.EQUALS },
        IsWeb: { value: null, matchMode: FilterMatchMode.EQUALS },
      });
    }
  }, [filters]);

  const handleDelete = async (rowData) => {
    try {
      const response = await axiosInstance.delete(
        `/accom/MandatorySupplement?MandatorySuppId=${rowData.MandatorySuppId}`
      );
      if (response.status === 200) {
        refreshData();
        showToast(toast, "success", "Success", "Compulsory supplement Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
    }
  };

  const handleEdit = async (rowData) => {
    setEditRowData(rowData);
    setOpenEditDialog(true);
  };

  const renderMealPlans = (mealPlans) => {
    return mealPlans.map((meal, index) => (
      <Chip label={meal.MealPlanName} key={index} sx={{ margin: "2px" }} />
    ));
  };

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this compulsory supplement?",
      header: "Confirm Deletion",
      icon: "pi pi-exclamation-triangle",
      accept: () => handleDelete(rowData),
    });
  };

  // Filter elements
  const renderCategoryFilter = (
    <Dropdown
      value={filterCategory}
      options={categoryOptions}
      onChange={(e) => setFilterCategory(e.value)}
      placeholder="Choose a Category"
      showClear
    />
  );

  const renderMealPlanFilter = (
    <Dropdown
      value={filterMealPlan}
      options={mealPlanOptions}
      onChange={(e) => setFilterMealPlan(e.value)}
      placeholder="Choose a Meal Plan"
      showClear
    />
  );

  const renderDateFilter = (
    <Box>
      <Calendar
        value={filterDateFrom}
        onChange={(e) => setFilterDateFrom(e.value)}
        dateFormat="dd/mm/yy"
        placeholder="From Date"
        showButtonBar
      />
      <Calendar
        value={filterDateTo}
        onChange={(e) => setFilterDateTo(e.value)}
        dateFormat="dd/mm/yy"
        placeholder="To Date"
        showButtonBar
      />
    </Box>
  );

  const renderBooleanFilter = (field) => {
    return (
      <Dropdown
        value={filters?.[field]?.value || null}
        options={[
          { label: "Yes", value: true },
          { label: "No", value: false },
        ]}
        onChange={(e) => {
          const value = e.value;
          setFilters((prevFilters) => ({
            ...prevFilters,
            [field]: { value, matchMode: FilterMatchMode.EQUALS },
          }));
        }}
        placeholder="Choose"
        showClear
      />
    );
  };

  return (
    <Box>
      <DataTable
        value={data}
        paginator
        rows={10}
        stripedRows
        sortMode="multiple"
        size="small"
        loading={loading}
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
      >
        <Column
          field="MandatoryCategory.MandatoryCategoryName"
          header="Name"
          style={{ width: "15%" }}
          sortable
          filter
          filterElement={renderCategoryFilter}
          showFilterMenu={false}
        />
        <Column
          field="MandatoryDate"
          header="Date"
          style={{ width: "12%" }}
          sortable
          filter
          filterElement={renderDateFilter}
          showFilterMenu={false}
        />
        <Column
          field="MealPlan"
          header="Meal Plans"
          style={{ width: "20%" }}
          body={(rowData) => renderMealPlans(rowData.MealPlan)}
          filter
          filterElement={renderMealPlanFilter}
          showFilterMenu={false}
        />
        <Column
          field="ClaimAdultRate"
          header="Claim Adult"
          style={{ width: "8%" }}
          sortable
          filter
          showFilterMenu={false}
          filterPlaceholder="Adult Rate"
        />
        <Column
          field="ClaimTeenRate"
          header="Claim Teen"
          style={{ width: "8%" }}
          sortable
          filter
          showFilterMenu={false}
          filterPlaceholder="Teen Rate"
        />
        <Column
          field="ClaimChildRate"
          header="Claim Child"
          style={{ width: "8%" }}
          sortable
          filter
          showFilterMenu={false}
          filterPlaceholder="Child Rate"
        />
        <Column
          field="ClaimInfantRate"
          header="Claim Infant"
          style={{ width: "8%" }}
          sortable
          filter
          showFilterMenu={false}
          filterPlaceholder="Infant Rate"
        />

        <Column
          field="ExcludeMeal"
          header="Exclude Meal"
          style={{ width: "8%" }}
          sortable
          body={(rowData) => <Checkbox checked={rowData.ExcludeMeal} />}
          filter
          filterElement={renderBooleanFilter("ExcludeMeal")}
          showFilterMenu={false}
        />
        <Column
          field="IsWeb"
          header="Is Web"
          style={{ width: "8%" }}
          sortable
          body={(rowData) => <Checkbox checked={rowData.IsWeb} />}
          filter
          filterElement={renderBooleanFilter("IsWeb")}
          showFilterMenu={false}
        />

        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton
              onClick={() => handleEdit(rowData)}
              title="Edit Compulsory Supplement"
            >
              <EditOutlinedIcon sx={{ color: colors.primary }} />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "8%" }}
          body={(rowData) => (
            <IconButton
              onClick={() => confirmDelete(rowData)}
              title="Delete Compulsory"
            >
              <DeleteOutlinedIcon sx={{ color: colors.alert }} />
            </IconButton>
          )}
        />
      </DataTable>

      <ConfirmDialog />
    </Box>
  );
};

export default MandatorySupplement;
