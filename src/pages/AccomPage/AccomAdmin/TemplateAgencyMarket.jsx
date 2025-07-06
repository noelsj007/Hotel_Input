import { useState, useEffect, useRef } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button } from "@mui/material";
import { Toast } from "primereact/toast";

import AddIcon from "@mui/icons-material/Add";

import { showToast } from "../../../Helper";
import { colors } from "../../../Const";

import GroupingAgMk from "../../../components/Accom Input/HotelAdmin/TemplateAgencyMarket/GroupingAgMk";
import AddGroupingAgMk from "../../../components/Accom Input/HotelAdmin/TemplateAgencyMarket/AddGroupingAgMk";
import EditGroupingAgMk from "../../../components/Accom Input/HotelAdmin/TemplateAgencyMarket/EditGroupingAgMk";

const TemplateAgencyMarket = () => {
  const toast = useRef(null);

  const [agencyTemplate, setAgencyTemplate] = useState(null);
  const [agencyForm, setAgencyForm] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editRowData, setEditRowData] = useState(null);

  const fetchAgencyTemplateForm = async () => {
    try {
      const response = await axiosInstance.get(`/accom/TemplateAgMkForm`);
      if (response.status === 200) {
        setAgencyForm(response.data.form);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAgencyTemplate = async () => {
    try {
      const response = await axiosInstance.get(`/accom/TemplateAgMk`);
      if (response.status === 200) {
        setAgencyTemplate(response.data.agency_grouping);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAgencyTemplate();
    fetchAgencyTemplateForm();
  }, []);

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Template Agency & Market</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          loading={agencyForm === null}
          sx={{
            ml: "auto",
            mb: 0.5,
            height: "2.5rem",
            backgroundColor: colors.primary,
          }}
          onClick={() => setOpenDialog(true)}
        >
          Create a Temalpate
        </Button>
      </Box>
      <GroupingAgMk
        agencyTemplate={agencyTemplate}
        fetchAgencyTemplate={fetchAgencyTemplate}
        form={agencyForm}
        showToast={showToast}
        loadingForm={agencyForm === null}
        setEditRowData={setEditRowData}
        setOpenEditDialog={setOpenEditDialog}
      />
      {openDialog && (
        <AddGroupingAgMk
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          form={agencyForm}
          showToast={showToast}
          toast={toast}
          fetchAgencyTemplate={fetchAgencyTemplate}
        />
      )}
      {openEditDialog && (
        <EditGroupingAgMk
          open={openEditDialog}
          handleClose={() => setOpenEditDialog(false)}
          form={agencyForm}
          showToast={showToast}
          toast={toast}
          fetchAgencyTemplate={fetchAgencyTemplate}
          editRowData={editRowData}
        />
      )}
    </Box>
  );
};

export default TemplateAgencyMarket;
