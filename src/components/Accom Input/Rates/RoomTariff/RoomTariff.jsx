/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Chip, Box, IconButton } from "@mui/material";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FilterMatchMode } from "primereact/api";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Paginator } from "primereact/paginator";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

import { colors } from "../../../../Const";
import { formatDate } from "../../../../Helper";
import DialogPeriodList from "../../Accom Mini Components/DialogPeriodList";

const MAX_CHIP_DISPLAY = 2;

const RoomTariff = ({
  data,
  loading,
  setLoading,
  fetchTariff,
  fetchRoomTariffs,
  toast,
  showToast,
  form,
  setRoomDetail,
  setOccupancy,
  roomDetail,
  occupancy,
  validFrom,
  validTo,
  setValidFrom,
  setValidTo,
  pagination,
  onPageChange,
  // Add duplicate handler prop
  onDuplicate,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedValidities, setSelectedValidities] = useState([]);
  const [filters, setFilters] = useState(null);

  const roomOptions = (form?.room_detail?.options || []).map((cur) => ({
    label: cur.label,
    value: cur.value,
  }));

  const occupancyOptions = (form?.occupancy?.options || []).map((occ) => ({
    label: occ.label,
    value: occ.value,
  }));

  const typeOptions = (form?.tariff_type?.options || []).map((type) => ({
    label: type.label,
    value: type.value,
  }));

  useEffect(() => {
    if (!filters) {
      setFilters({
        TariffType: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimAdultRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimTeenRate: { value: null, matchMode: FilterMatchMode.EQUALS },
        ClaimChildRate: { value: null, matchMode: FilterMatchMode.EQUALS },
      });
    }
  }, [filters]);

  const handleOpenDialog = (validities) => {
    setSelectedValidities(validities);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedValidities([]);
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

  const handleDeleteRoomTariff = async (roomTariffId) => {
    setLoading(true);
    try {
      await axiosInstance.delete(`/accom/RoomTariff`, {
        params: {
          RoomTariffId: roomTariffId,
        },
      });
      const controller = new AbortController();
      await fetchRoomTariffs(controller);
      showToast(toast, "success", "Success", "Room Tariff Deleted");
      setLoading(false);
    } catch (err) {
      showToast(toast, "error", "Error", `Error to fetch tariff: ${err}`);
      setLoading(false);
    }
  };

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this tariff?",
      header: "Confirm Deletion",
      icon: <WarningAmberOutlinedIcon />,
      accept: () => handleDeleteRoomTariff(rowData.RoomTariffId),
    });
  };

  const handleEditRoomTariff = async (roomTariff) => {
    fetchTariff(roomTariff.RoomTariffId);
  };

  const handleDuplicateRoomTariff = async (roomTariff) => {
    if (onDuplicate) {
      onDuplicate(roomTariff.RoomTariffId);
    }
  };

  const renderRoomDetailFilter = (
    <Dropdown
      value={roomDetail}
      options={roomOptions}
      onChange={(e) => setRoomDetail(e.value)}
      placeholder="Choose a Room"
      showClear
      filter
    />
  );

  const renderOccupancyFilter = (
    <Dropdown
      value={occupancy}
      options={occupancyOptions}
      onChange={(e) => setOccupancy(e.value)}
      placeholder="Choose an Occupancy"
      showClear
    />
  );

  const renderTypeFilter = (
    <Dropdown
      value={filters?.TariffType?.value || null}
      options={typeOptions}
      onChange={(e) => {
        const value = e.value;
        setFilters((prevFilters) => ({
          ...prevFilters,
          TariffType: { value, matchMode: FilterMatchMode.EQUALS },
        }));
      }}
      placeholder="Choose a Type"
      showClear
    />
  );

  const renderPeriodFilter = (
    <Box>
      <Calendar
        value={validFrom}
        onChange={(e) => {
          setValidFrom(e.value);
        }}
        dateFormat="dd/mm/yy"
        placeholder="From"
        showButtonBar
      />
      <Calendar
        value={validTo}
        onChange={(e) => {
          setValidTo(e.value);
        }}
        dateFormat="dd/mm/yy"
        placeholder="To"
        showButtonBar
      />
    </Box>
  );

  // Handle pagination change
  const handlePageChange = (event) => {
    onPageChange(event.page + 1); // PrimeReact uses 0-based indexing
  };

  return (
    <Box>
      {/* DataTable WITHOUT built-in pagination */}
      <DataTable
        value={data}
        loading={loading}
        size="small"
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
        emptyMessage="No tariffs found"
      >
        <Column
          field="RoomDetail.RoomDetailName"
          header="Room Name"
          style={{ width: "25%" }}
          filter
          filterElement={renderRoomDetailFilter}
          showFilterMenu={false}
        />
        <Column
          body={validityFormatter}
          header="Periode"
          style={{ minWidth: "15%" }}
          filter
          filterElement={renderPeriodFilter}
          showFilterMenu={false}
        />
        <Column
          field="Occupancy.OccupancyName"
          header="Occupancy"
          style={{ width: "5%" }}
          filter
          filterElement={renderOccupancyFilter}
          showFilterMenu={false}
        />
        <Column
          field="TariffType"
          header="Type"
          style={{ width: "5%" }}
          filter
          filterElement={renderTypeFilter}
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
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton onClick={() => handleDuplicateRoomTariff(rowData)}>
              <ContentCopyIcon sx={{ color: colors.primary }} />
            </IconButton>
          )}
        />
        <Column
          header=""
          style={{ width: "5%" }}
          body={(rowData) => (
            <IconButton onClick={() => handleEditRoomTariff(rowData)}>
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

      {/* Separate server-side pagination */}
      {pagination && pagination.total_pages > 1 && (
        <Paginator
          first={(pagination.page - 1) * pagination.page_size}
          rows={pagination.page_size}
          totalRecords={pagination.total_items}
          onPageChange={handlePageChange}
        />
      )}

      <ConfirmDialog />
      {openDialog && (
        <DialogPeriodList
          openDialog={openDialog}
          handleCloseDialog={handleCloseDialog}
          selectedValidities={selectedValidities}
        />
      )}
    </Box>
  );
};

export default RoomTariff;
