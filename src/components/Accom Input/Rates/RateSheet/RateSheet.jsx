/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";
import { useNavigate } from "react-router-dom";

import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { FilterMatchMode } from "primereact/api";
import { DataTable } from "primereact/datatable";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import {
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Box,
  IconButton,
} from "@mui/material";

import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import LaunchIcon from "@mui/icons-material/Launch";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

import { colors } from "../../../../Const";
import { formatDate } from "../../../../Helper";

const RateSheet = ({
  rateSheets,
  fetchData,
  showToast,
  toast,
  loading,
  setLoading,
  setEditRow,
  setEditRowOpen,
  formLoading,
  form,
  setFilterAgencyCountry,
  filterAgencyCountry,
}) => {
  const MAX_CHIP_DISPLAY = 2;
  const navigate = useNavigate();

  const currencyOptions = (form?.currency_claim?.options || []).map((cur) => ({
    label: cur.label,
    value: cur.value,
  }));
  const cancellationTypeOptions = (form?.cancellation_type?.options || []).map(
    (opt) => ({
      label: opt.label,
      value: opt.value,
    })
  );

  const webOptions = [
    { label: "Web", value: true },
    { label: "Not Web", value: false },
  ];

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogContent, setDialogContent] = useState({ type: "", details: [] });
  const [filters, setFilters] = useState({
    ValidFrom: { value: null, matchMode: FilterMatchMode.EQUALS },
    ValidTo: { value: null, matchMode: FilterMatchMode.EQUALS }, // Add missing ValidTo filter
    CancellationType: { value: null, matchMode: FilterMatchMode.EQUALS },
    Markup: { value: null, matchMode: FilterMatchMode.CONTAINS },
    CurrencyClaim: { value: null, matchMode: FilterMatchMode.EQUALS },
    RateSheetLabel: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  const handleNavigate = (rateSheet) => {
    sessionStorage.setItem("selectedRateSheet", JSON.stringify(rateSheet));

    navigate(
      `/HotelManagement/RateSheet/Rates?RateSheetId=${rateSheet.RateSheetId}`
    );
  };

  const handleView = (row) => {
    handleNavigate(row);
  };

  const onEdit = (row) => {
    setEditRow(row);
    setEditRowOpen(true);
  };

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this Rate Sheet?",
      header: "Confirm Deletion",
      icon: <WarningAmberOutlinedIcon fontSize="large" />,
      accept: () => handleDelete(rowData),
    });
  };

  const handleDelete = async (row) => {
    setLoading(true);
    try {
      const response = await axiosInstance.delete("/accom/Ratesheet", {
        params: { RateSheetId: row.RateSheetId },
      });
      if (response.status === 200) {
        const controller = new AbortController();
        await fetchData(controller);
        showToast(toast, "success", "Success", "Rate Sheet Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      console.error("Error deleting rate sheet:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowDetails = (type, details) => {
    setDialogContent({ type, details });
    setOpenDialog(true);
  };

  const countryFormatter = (rowData) => {
    const countryNames = rowData.Country.map((country) => country.name);
    const displayCountries = countryNames.slice(0, MAX_CHIP_DISPLAY);
    const remainingCountriesCount =
      countryNames.length - displayCountries.length;

    return (
      <>
        {displayCountries.map((country, index) => (
          <Chip
            key={index}
            label={country}
            style={{ marginRight: 5, marginBottom: 5 }}
            variant="outlined"
          />
        ))}
        {remainingCountriesCount > 0 && (
          <Chip
            label={`+${remainingCountriesCount} more`}
            style={{
              marginRight: 5,
              marginBottom: 5,
              backgroundColor: colors.primary,
              color: colors.third,
            }}
            onClick={() => handleShowDetails("Countries", countryNames)}
          />
        )}
      </>
    );
  };

  const agencyFormatter = (rowData) => {
    const agencyNames = rowData.Agency.map((agency) => agency.name);
    const displayAgencies = agencyNames.slice(0, MAX_CHIP_DISPLAY);
    const remainingAgenciesCount = agencyNames.length - displayAgencies.length;

    return (
      <>
        {displayAgencies.map((agency, index) => (
          <Chip
            key={index}
            label={agency}
            style={{ marginRight: 5, marginBottom: 5 }}
            variant="outlined"
          />
        ))}
        {remainingAgenciesCount > 0 && (
          <Chip
            label={`+${remainingAgenciesCount} more`}
            style={{
              marginRight: 5,
              marginBottom: 5,
              backgroundColor: colors.primary,
              color: colors.third,
            }}
            onClick={() => handleShowDetails("Agencies", agencyNames)}
            color="primary"
          />
        )}
      </>
    );
  };

  const allMarketFormatter = () => {
    return (
      <Chip
        key="1"
        label="All Market"
        style={{ marginRight: 5, marginBottom: 5 }}
        variant="outlined"
      />
    );
  };

  const combinedFormatter = (rowData) => {
    if (rowData.RateSheetFor === 1) {
      return countryFormatter(rowData);
    } else if (rowData.RateSheetFor === 2) {
      return agencyFormatter(rowData);
    }
    return allMarketFormatter();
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

  const renderCurrencyFilter = (field) => {
    const CurrencyFilterComponent = (options) => (
      <Dropdown
        value={options.value}
        options={currencyOptions}
        onChange={(e) => {
          setFilters((prevFilters) => ({
            ...prevFilters,
            [field]: {
              ...prevFilters[field],
              value: e.value,
            },
          }));
        }}
        placeholder="Currency"
        showClear
      />
    );
    CurrencyFilterComponent.displayName = `CurrencyFilter_${field}`;
    return CurrencyFilterComponent;
  };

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
      placeholder="Status"
      showClear
    />
  );

  return (
    <Box sx={{ mt: 4 }}>
      <ConfirmDialog />
      {renderDialog()}

      <DataTable
        value={rateSheets}
        paginator
        rows={10}
        sortMode="multiple"
        size="small"
        loading={loading}
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
      >
        <Column
          field="RateSheetLabel"
          header="Label"
          style={{ width: "20%" }}
          filter
          filterPlaceholder="Search label..."
          filterMatchMode={FilterMatchMode.CONTAINS}
          showFilterMenu={false}
          sortable
        />
        <Column
          field="ValidFrom"
          header="Valid From"
          dataType="date"
          body={(rowData) => formatDate(rowData.ValidFrom)}
          style={{ width: "15%" }}
          filter
          filterField="ValidFrom"
          filterElement={() => (
            <Calendar
              value={filters.ValidFrom.value}
              onChange={(e) => {
                setFilters((prevFilters) => ({
                  ...prevFilters,
                  ValidFrom: {
                    ...prevFilters.ValidFrom,
                    value: e.value,
                  },
                }));
              }}
              dateFormat="dd/mm/yy"
              placeholder="Choose a Date From"
              showButtonBar
            />
          )}
          showFilterMenu={false}
        />
        <Column
          field="ValidTo"
          header="Valid To"
          dataType="date"
          body={(rowData) => formatDate(rowData.ValidTo)}
          style={{ width: "15%" }}
          filter
          filterField="ValidTo"
          filterElement={() => (
            <Calendar
              value={filters.ValidTo.value}
              onChange={(e) => {
                setFilters((prevFilters) => ({
                  ...prevFilters,
                  ValidTo: {
                    ...prevFilters.ValidTo,
                    value: e.value,
                  },
                }));
              }}
              dateFormat="dd/mm/yy"
              placeholder="Choose a Date To"
              showButtonBar
            />
          )}
          showFilterMenu={false}
        />
        <Column
          field="Markup"
          header="Markup"
          style={{ width: "10%" }}
          body={(rowData) => `${rowData.Markup} %`}
          filter
          showFilterMenu={false}
          filterField="Markup"
          filterPlaceholder="Choose Markup"
        />
        <Column
          field="CurrencyClaim"
          header="Currency Claim"
          style={{ width: "10%" }}
          filter
          filterField="CurrencyClaim"
          filterElement={renderCurrencyFilter("CurrencyClaim")}
          showFilterMenu={false}
          body={(rowData) => rowData.CurrencyClaim}
        />
        <Column
          field="IsWeb"
          header="Web"
          style={{ width: "5%" }}
          filter
          filterElement={renderWebFilter("IsWeb")}
          showFilterMenu={false}
          body={(rowData) => <span>{rowData.IsWeb ? "Web" : "Not Web"}</span>}
        />
        <Column
          header="Agencies/Countries"
          body={combinedFormatter}
          style={{ width: "20%" }}
          bodyStyle={{ fontSize: "0.85rem" }}
          filter
          filterField="Agencies/Countries"
          filterElement={() => (
            <InputText
              value={filterAgencyCountry}
              onChange={(e) => setFilterAgencyCountry(e.target.value)}
              placeholder="Search for a Agency or a Country"
            />
          )}
          showFilterMenu={false}
        />
        <Column
          header=""
          style={{ width: "10%" }}
          body={(row) => (
            <Box sx={{ display: "flex", gap: 2 }}>
              <IconButton
                size="small"
                onClick={() => handleView(row)}
                title="View"
                sx={{ color: colors.primary }}
              >
                <LaunchIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => onEdit(row)}
                title="Edit"
                loading={formLoading}
                sx={{ color: colors.primary }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => confirmDelete(row)}
                title="Delete"
                sx={{ color: colors.alert }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        />
      </DataTable>
    </Box>
  );
};

RateSheet.displayName = "RateSheet";
export default RateSheet;
