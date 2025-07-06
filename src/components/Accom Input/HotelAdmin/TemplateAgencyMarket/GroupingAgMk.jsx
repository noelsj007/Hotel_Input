import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Chip, Stack, IconButton } from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import { colors } from "../../../../Const";

const GroupingAgMk = ({
  agencyTemplate,
  fetchAgencyTemplate,
  toast,
  showToast,
  loadingForm,
  setEditRowData,
  setOpenEditDialog,
}) => {
  const [loading, setLoading] = useState(false);

  const confirmDelete = (rowData) => {
    confirmDialog({
      message: "Are you sure you want to delete this template?",
      header: "Confirm Deletion",
      icon: <WarningAmberOutlinedIcon />,
      accept: () => handleDelete(rowData),
    });
  };

  const handleDelete = async (rowData) => {
    try {
      setLoading(true);
      const response = await axiosInstance.delete(
        `/accom/TemplateAgMk?TemplateAgMkId=${rowData.GroupingAgencyId}`
      );
      if (response.status === 200) {
        await fetchAgencyTemplate();
        showToast(toast, "success", "Success", "Template Deleted");
      } else {
        showToast(toast, "error", "Error", response.data);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopie = async (rowData) => {
    // setRowData(rowData);
    // setOpenCopieDialog(true);
  };

  const handleEdit = async (rowData) => {
    setEditRowData(rowData);
    setOpenEditDialog(true);
  };

  const agenciesBodyTemplate = (rowData) => {
    return (
      <Stack direction="row" spacing={1} flexWrap="wrap">
        {rowData.Agencies?.map((agency) => (
          <Chip
            key={agency.id_agency}
            label={agency.name}
            variant="outlined"
            size="small"
            sx={{ mb: 0.5 }}
          />
        ))}
      </Stack>
    );
  };

  return (
    <Box>
      <ConfirmDialog />
      <DataTable
        value={agencyTemplate}
        loading={loading}
        paginator
        rows={10}
        size="small"
        emptyMessage="No data found"
      >
        <Column field="GroupingAgencyName" header="Group Name" />
        <Column header="Agencies" body={agenciesBodyTemplate} />
        <Column
          header=""
          body={(rowData) => (
            <IconButton
              onClick={() => handleCopie(rowData)}
              title="Duplicate Template"
              sx={{ color: colors.primary }}
              loading={loadingForm}
            >
              <ContentCopyIcon />
            </IconButton>
          )}
        />
        <Column
          header=""
          body={(rowData) => (
            <IconButton
              onClick={() => handleEdit(rowData)}
              title="Edit Template"
              loading={loadingForm}
              sx={{ color: colors.primary }}
            >
              <EditOutlinedIcon />
            </IconButton>
          )}
        />
        <Column
          header=""
          body={(rowData) => (
            <IconButton
              onClick={() => confirmDelete(rowData)}
              title="Delete Template"
            >
              <DeleteOutlinedIcon sx={{ color: colors.alert }} />
            </IconButton>
          )}
        />
      </DataTable>
    </Box>
  );
};

export default GroupingAgMk;
