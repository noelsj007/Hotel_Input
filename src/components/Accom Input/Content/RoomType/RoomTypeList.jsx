/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from "primereact/calendar";
import { FilterMatchMode } from 'primereact/api';
import { confirmDialog } from 'primereact/confirmdialog';
import { Box, IconButton, Tooltip } from "@mui/material";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import AddIcon from "@mui/icons-material/Add";
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

import RoomDetailTable from "../RoomDetail/RoomDetailTable";
import { colors } from "../../../../Const";

const RoomTypeList = ({
  roomTypes,
  onEdit,
  onDelete,
  onEditDetail,
  onDeleteDetail,
  onAddRoomDetail,
  loading,
  toast,
  showToast,
  // New props for filtering
  roomCategoryOptions = [], // Pass from parent - array of {label, value}
  filterRoomName,
  setFilterRoomName,
  filterCategory,
  setFilterCategory,
  filterValidFrom,
  setFilterValidFrom,
  filterValidTo,
  setFilterValidTo,
  filterMaxPax,
  setFilterMaxPax
}) => {
  const [expandedRows, setExpandedRows] = useState({});
  const [filters, setFilters] = useState(null);

  useEffect(() => {
    setExpandedRows({});
  }, [roomTypes]);

  // Initialize filters
  useEffect(() => {
    if (!filters) {
      setFilters({
        room_name: { value: null, matchMode: FilterMatchMode.EQUALS },
        RoomCategory: { value: null, matchMode: FilterMatchMode.EQUALS },
        max_pax: { value: null, matchMode: FilterMatchMode.EQUALS },
        ValidFrom: { value: null, matchMode: FilterMatchMode.EQUALS },
        ValidTo: { value: null, matchMode: FilterMatchMode.EQUALS },
      });
    }
  }, [filters]);

  const onRowToggle = (e) => {
    setExpandedRows(e.data);
  };

  // Confirmation dialog for delete, now correctly awaits onDelete
  const confirmDelete = (roomTypeId, roomTypeName) => {
    confirmDialog({
      message: `Are you sure you want to delete the room type "${roomTypeName}"? This action cannot be undone.`,
      header: 'Confirm Deletion',
      icon: <WarningAmberOutlinedIcon />,
      accept: async () => {
        try {
          await onDelete(roomTypeId); // Will show toast in parent
        } catch {
          // Parent shows error toast, so this is just for completeness
        }
      }
    });
  };

  const processedRoomTypes = React.useMemo(() => {
    if (!roomTypes || !Array.isArray(roomTypes)) {
      return [];
    }
    return roomTypes.map((item, index) => {
      const uniqueId = item.RoomTypeId ? item.RoomTypeId : `generated-id-${index}`;
      return {
        ...item,
        id_roomtype: uniqueId,
        code: item.RoomTypeId || item.id_roomtype || uniqueId,
        room_name: item.RoomTypeName || item.room_name || "Unnamed Room",
        room_category: item.room_category || item.category || item.Category || "N/A",
        max_pax: item.max_pax || item.MaxPax || 0,
        valid_from: item.valid_from || item.ValidFrom || "",
        valid_to: item.valid_to || item.ValidTo || ""
      };
    });
  }, [roomTypes]);

  // Create room name options from processed room types
  const roomNameOptions = React.useMemo(() => {
    const uniqueRoomNames = [...new Set(processedRoomTypes.map(rt => rt.room_name))];
    return uniqueRoomNames.map(name => ({
      label: name,
      value: name
    }));
  }, [processedRoomTypes]);

  // Create max pax options from processed room types
  const maxPaxOptions = React.useMemo(() => {
    const uniqueMaxPax = [...new Set(processedRoomTypes.map(rt => rt.max_pax))].sort((a, b) => a - b);
    return uniqueMaxPax.map(pax => ({
      label: pax.toString(),
      value: pax
    }));
  }, [processedRoomTypes]);

  const rowExpansionTemplate = (rowData) => (
    <Box sx={{ p: 2, backgroundColor: "#f7f7f7" }}>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
        <Tooltip title="Add Room Detail">
          <IconButton onClick={() => onAddRoomDetail(rowData)}>
            <AddIcon color="primary" />
          </IconButton>
        </Tooltip>
      </Box>
      <RoomDetailTable
        roomTypeId={rowData.code}
        onEditDetail={(detail) => onEditDetail(rowData, detail)}
        onDeleteDetail={async (detailId) => {
          try {
            await onDeleteDetail(detailId); // Parent handles toast!
          } catch (error) {
            showToast(toast, 'error', 'Error', error.response?.data?.error || error.message || 'Failed to delete room detail');
          }
        }}
        toast={toast}
        showToast={showToast}
      />
    </Box>
  );

  const actionBody = (rowData) => (
    <>
      <Tooltip title="Edit Room Type">
        <IconButton onClick={() => onEdit(rowData)}>
          <EditOutlinedIcon sx={{ color: colors.primary }} />
        </IconButton>
      </Tooltip>
      <Tooltip title="Delete Room Type">
        <IconButton onClick={() => confirmDelete(rowData.code, rowData.room_name)}>
          <DeleteOutlinedIcon sx={{ color: colors.alert }} />
        </IconButton>
      </Tooltip>
    </>
  );

  // Filter render functions
  const renderRoomNameFilter = (
    <Dropdown
      value={filterRoomName}
      options={roomNameOptions}
      onChange={(e) => setFilterRoomName(e.value)}
      placeholder="Choose a Room Name"
      showClear
    />
  );

  const renderCategoryFilter = (
    <Dropdown
      value={filterCategory}
      options={roomCategoryOptions}
      onChange={(e) => setFilterCategory(e.value)}
      placeholder="Choose a Category"
      showClear
    />
  );

  const renderValidFromFilter = (
    <Calendar
      value={filterValidFrom}
      onChange={(e) => setFilterValidFrom(e.value)}
      dateFormat="dd/mm/yy"
      placeholder="Choose Date From"
      showButtonBar
    />
  );

  const renderValidToFilter = (
    <Calendar
      value={filterValidTo}
      onChange={(e) => setFilterValidTo(e.value)}
      dateFormat="dd/mm/yy"
      placeholder="Choose Date To"
      showButtonBar
    />
  );

  const renderMaxPaxFilter = (
    <Dropdown
      value={filterMaxPax}
      options={maxPaxOptions}
      onChange={(e) => setFilterMaxPax(e.value)}
      placeholder="Choose Max Pax"
      showClear
    />
  );

  return (
    <Box sx={{ mt: 2 }}>
      <DataTable
        value={processedRoomTypes}
        dataKey="id_roomtype"
        expandedRows={expandedRows}
        onRowToggle={onRowToggle}
        rowExpansionTemplate={rowExpansionTemplate}
        sortMode="multiple"
        size="small"
        responsiveLayout="scroll"
        loading={loading}
        paginator
        rows={10}
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
        filterDisplay="row"
        key="room-type-data-table"
        rowClassName={(data) => {
          return `room-type-row-${data.id_roomtype || 'unknown'}`;
        }}
      >
        <Column expander style={{ width: "3em" }} />
        <Column 
          field="room_name" 
          header="Room Name" 
          style={{ width: "25%" }} 
          sortable 
          filter
          filterElement={renderRoomNameFilter}
          showFilterMenu={false}
        />
        <Column
          field="RoomCategory"
          header="Category"
          style={{ width: "20%" }}
          sortable
          filter
          filterElement={renderCategoryFilter}
          showFilterMenu={false}
          body={(rowData) => {
            // Try multiple possible category field names and structures
            const category = rowData.RoomCategory?.RoomCategoryName || 
                           rowData.RoomCategory?.name || 
                           rowData.room_category?.name ||
                           rowData.room_category ||
                           rowData.Category?.name ||
                           rowData.Category ||
                           "N/A";
            return category;
          }}
        />
        <Column 
          field="max_pax" 
          header="Max Pax" 
          style={{ width: "10%" }} 
          sortable 
          filter
          filterElement={renderMaxPaxFilter}
          showFilterMenu={false}
        />
        <Column
          field="valid_from"
          header="Valid From"
          style={{ width: "15%" }}
          dateformat="dd/mm/yy"
          filter
          filterElement={renderValidFromFilter}
          showFilterMenu={false}
          body={(rowData) => {
            if (!rowData.valid_from) return "";
            const date = new Date(rowData.valid_from);
            return date.toLocaleDateString("en-GB", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });
          }}
          sortable
        />
        <Column
          field="valid_to"
          header="Valid To"
          style={{ width: "15%" }}
          dateformat="dd/mm/yy"
          filter
          filterElement={renderValidToFilter}
          showFilterMenu={false}
          body={(rowData) => {
            if (!rowData.valid_to) return "";
            const date = new Date(rowData.valid_to);
            return date.toLocaleDateString("en-GB", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });
          }}
          sortable
        />
        <Column header="" style={{ width: "12%" }} body={actionBody} />
      </DataTable>
    </Box>
  );
};

export default RoomTypeList;