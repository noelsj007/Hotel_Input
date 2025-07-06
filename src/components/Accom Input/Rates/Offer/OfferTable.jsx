/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Chip, IconButton } from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { FilterMatchMode } from "primereact/api";
import { Paginator } from "primereact/paginator";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import DialogPeriodList from "../../Accom Mini Components/DialogPeriodList";

import { colors } from "../../../../Const";
import { formatDate } from "../../../../Helper";

const OfferTable = ({
  data,
  setOpenEditDialog,
  setRowData,
  setOpenCopieDialog,
  toast,
  showToast,
  fetchOffer,
  loading,
  setLoading,
  form,
  pagination,
  onPageChange,
  filterValidFrom,
  setFilterValidFrom,
  filterValidTo,
  setFilterValidTo,
  filterOfferType,
  setFilterOfferType,
  filterCategory,
  setFilterCategory,
  filterIsWeb,
  setFilterIsWeb,
  filterOfferName,
  setFilterOfferName,
}) => {
  const MAX_CHIP_DISPLAY = 3;
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedValidities, setSelectedValidities] = useState([]);
  const [filters, setFilters] = useState(null);

  const categoryOfferOptions = (form?.category_offer?.options || []).map(
    (cat) => ({
      label: cat.label,
      value: cat.value,
    })
  );

  const offerTypeOptions = (form?.type_offer?.options || []).map((type) => ({
    label: type.label,
    value: type.value,
  }));

  useEffect(() => {
    if (!filters) {
      setFilters({
        OfferValue: { value: null, matchMode: FilterMatchMode.EQUALS },
        OfferValueMeal: { value: null, matchMode: FilterMatchMode.EQUALS },
      });
    }
  }, [filters]);

  const handleDelete = async (rowData) => {
    try {
      setLoading(true);
      const response = await axiosInstance.delete(
        `/accom/Offer?OfferId=${rowData.OfferId}`
      );
      if (response.status === 200) {
        const controller = new AbortController();
        await fetchOffer(controller);
        showToast(toast, "success", "Success", "Offer Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      console.error("Error during deletion:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopie = async (rowData) => {
    setRowData(rowData);
    setOpenCopieDialog(true);
  };

  const handleEdit = async (rowData) => {
    setRowData(rowData);
    setOpenEditDialog(true);
  };

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this offer?",
      header: "Confirm Deletion",
      icon: <WarningAmberOutlinedIcon />,
      accept: () => handleDelete(rowData),
    });
  };

  const handlePageChange = (event) => {
    onPageChange(event.page + 1);
  };

  const handleOpenDialog = (validities) => {
    setSelectedValidities(validities);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedValidities([]);
  };

  const validityFormatter = (rowData) => {
    const validities = rowData.TravelPeriod || [];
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

  const renderCategoryOfferFilter = (
    <Dropdown
      value={filterCategory}
      options={categoryOfferOptions}
      onChange={(e) => setFilterCategory(e.value)}
      placeholder="Choose a Category"
      showClear
    />
  );

  const renderOfferNameFilter = (
    <InputText
      value={filterOfferName || ""}
      onChange={(e) => {
        const value = e.target.value;
        setFilterOfferName(value || "");
      }}
      placeholder="Search offer name..."
      style={{ width: "100%" }}
    />
  );

  const renderOfferTypeFilter = (
    <Dropdown
      value={filterOfferType}
      options={offerTypeOptions}
      onChange={(e) => setFilterOfferType(e.value)}
      placeholder="Choose a Type"
      showClear
    />
  );

  const renderIsWebFilter = (
    <Dropdown
      value={filterIsWeb}
      options={[
        { label: "Web", value: true },
        { label: "Not Web", value: false },
      ]}
      onChange={(e) => setFilterIsWeb(e.value)}
      placeholder="Choose Web Status"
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
        style={{ marginBottom: 5, width: "100%" }}
      />
      <Calendar
        value={filterValidTo}
        onChange={(e) => setFilterValidTo(e.value)}
        dateFormat="dd/mm/yy"
        placeholder="To"
        showButtonBar
        style={{ width: "100%" }}
      />
    </Box>
  );

  return (
    <Box>
      <DataTable
        value={data}
        loading={loading}
        size="small"
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
        emptyMessage="No offers found"
      >
        <Column
          field="CategoryOffer.CategoryOfferName"
          header="Category"
          style={{ width: "10%" }}
          filter
          filterElement={renderCategoryOfferFilter}
          showFilterMenu={false}
        />
        <Column
          field="OfferName"
          header="Name"
          style={{ width: "25%" }}
          filter
          filterElement={renderOfferNameFilter}
          showFilterMenu={false}
        />
        <Column
          body={validityFormatter}
          header="Periode"
          style={{ width: "10%" }}
          filter
          filterElement={renderPeriodFilter}
          showFilterMenu={false}
        />
        <Column
          field="OfferType"
          header="Type"
          style={{ width: "10%" }}
          filter
          filterElement={renderOfferTypeFilter}
          showFilterMenu={false}
        />
        <Column
          field="OfferValue"
          header="Room Value"
          style={{ width: "5%" }}
          filter
          filterField="OfferValue"
          filterPlaceholder="Room Value"
          showFilterMenu={false}
        />
        <Column
          field="OfferValueMeal"
          header="Meal Value"
          style={{ width: "5%" }}
          filter
          filterField="OfferValueMeal"
          filterPlaceholder="Meal Value"
          showFilterMenu={false}
        />
        <Column
          field="IsWeb"
          header="Web"
          style={{ width: "10%" }}
          filter
          filterElement={renderIsWebFilter}
          showFilterMenu={false}
          body={(rowData) => <span>{rowData.IsWeb ? "Web" : "Not Web"}</span>}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton onClick={() => handleCopie(rowData)}>
              <ContentCopyIcon sx={{ color: colors.primary }} />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton onClick={() => handleEdit(rowData)}>
              <EditOutlinedIcon sx={{ color: colors.primary }} />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton onClick={() => confirmDelete(rowData)}>
              <DeleteOutlinedIcon sx={{ color: colors.alert }} />
            </IconButton>
          )}
        />
      </DataTable>

      {pagination && pagination.total_pages > 1 && (
        <Paginator
          first={(pagination.page - 1) * pagination.page_size}
          rows={pagination.page_size}
          totalRecords={pagination.total_items}
          onPageChange={handlePageChange}
        />
      )}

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

export default OfferTable;
