/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Typography, Paper, Divider, Button } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { RadioButton } from "primereact/radiobutton";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { FileUpload } from "primereact/fileupload";
import { ProgressSpinner } from "primereact/progressspinner";

import { colors } from "../../../../Const";

const AddGroupingAgMk = ({
  form,
  open,
  handleClose,
  showToast,
  toast,
  fetchAgencyTemplate,
}) => {
  const hotelOptions = form.hotel.options;
  const agencyOptions = form.agency.options.map((agency) => ({
    ...agency,
    label: `${agency.AgencyName} - ${agency.CountryCode}`,
    value: agency.AgencyId,
  }));

  const [loading, setLoading] = useState(false);
  const [templateType, setTemplateType] = useState("Agency");
  const [templateLabel, setTemplateLabel] = useState(null);
  const [selectedHotels, setSelectedHotels] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedAgencies, setSelectedAgencies] = useState([]);
  const [pendingAgencies, setPendingAgencies] = useState([]);

  const [selectedAgencyClicked, setSelectedAgencyClicked] = useState([]);
  const [pendingAgencyClicked, setPendingAgencyClicked] = useState([]);

  const agencyMapping = async (file) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("template_file", file);

      const response = await axiosInstance.post(
        "/accom/TemplateAgMkUpload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (response.status === 200) {
        setSelectedAgencies(response.data.valid.map((item) => item.id));
        setPendingAgencies(response.data.pending);
      }
    } catch {
      showToast("error", "Failed to upload file or fetch mapping.");
    } finally {
      setLoading(false);
    }
  };

  const toggleClickedItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = async () => {
    setLoading(true);

    const templatePayload = {
      name: templateLabel,
      agency_ids: selectedAgencies,
      hotel_ids: selectedHotels,
    };

    try {
      const response = await axiosInstance.post(
        "/accom/TemplateAgMk",
        templatePayload
      );
      if (response.status === 201) {
        const controller = new AbortController();
        await fetchAgencyTemplate(controller);
        showToast(toast, "success", "Success", "Template created");
        handleClose();
      } else {
        showToast(toast, "error", "Error", response.data.details);
      }
    } catch (error) {
      showToast(
        toast,
        "error",
        "Error",
        error.response ? String(error.response.data) : String(error.message)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      header="Create Template"
      visible={open}
      style={{ width: "80%", height: "85%" }}
      onHide={() => {
        if (!open) return;
        handleClose(false);
      }}
    >
      {loading && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(255, 255, 255, 0.7)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ProgressSpinner
            style={{ width: "50px", height: "50px" }}
            strokeWidth="5"
          />
        </Box>
      )}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "row", width: "100%" }}>
          {["Agency", "Country"].map((type) => (
            <Box
              key={type}
              sx={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                height: 50,
              }}
            >
              <RadioButton
                inputId={type.toLowerCase()}
                name="template"
                value={type}
                onChange={(e) => setTemplateType(e.value)}
                checked={templateType === type}
              />
              <label htmlFor={type.toLowerCase()}>{type}</label>
            </Box>
          ))}
        </Box>

        <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
          <FileUpload
            mode="basic"
            name="file"
            accept=".xlsx,.xls"
            auto
            customUpload
            chooseLabel="Upload"
            uploadHandler={(e) => {
              if (e.files && e.files.length > 0) {
                agencyMapping(e.files[0]);
              }
            }}
          />
          <InputText
            placeholder="Provide a Label"
            style={{ width: "50%" }}
            value={templateLabel}
            onChange={(e) => setTemplateLabel(e.target.value)}
          />
          <MultiSelect
            style={{ width: "50%" }}
            value={selectedHotels}
            filter
            options={hotelOptions}
            onChange={(e) => {
              setSelectedHotels(e.value);
              setSelectAll(e.value.length === hotelOptions.length);
            }}
            selectAll={selectAll}
            onSelectAll={(e) => {
              const newVal = e.checked
                ? hotelOptions.map((opt) => opt.value)
                : [];
              setSelectedHotels(newVal);
              setSelectAll(e.checked);
            }}
            virtualScrollerOptions={{ itemSize: 43 }}
            placeholder="Select Hotels"
            display="chip"
          />
        </Box>

        <Box
          sx={{ display: "flex", flexDirection: "row", gap: 2, width: "100%" }}
        >
          <MultiSelect
            filter
            virtualScrollerOptions={{ itemSize: 38 }}
            options={agencyOptions}
            optionLabel="label"
            display="chip"
            placeholder="Select Agencies"
            value={selectedAgencies}
            onChange={(e) => setSelectedAgencies(e.value)}
            style={{ width: "75%", height: 50 }}
          />

          <Paper
            elevation={2}
            sx={{
              p: 2,
              height: 250,
              width: "25%",
              overflowY: "auto",
              border: "1px solid #ddd",
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle1" gutterBottom>
              Selected Agencies
            </Typography>
            <Divider sx={{ mb: 1 }} />
            {selectedAgencies.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No agency selected
              </Typography>
            ) : (
              selectedAgencies.map((agencyId, idx) => {
                const agency = agencyOptions.find(
                  (opt) => opt.value === agencyId
                );
                const isClicked = selectedAgencyClicked.includes(agencyId);
                return (
                  <Typography
                    key={idx}
                    variant="body2"
                    sx={{
                      mb: 0.5,
                      cursor: "pointer",
                      backgroundColor: isClicked
                        ? "rgba(255, 235, 59, 0.7)"
                        : "transparent",
                    }}
                    onClick={() =>
                      toggleClickedItem(
                        selectedAgencyClicked,
                        setSelectedAgencyClicked,
                        agencyId
                      )
                    }
                  >
                    {agency ? agency.label : `Unknown agency (ID: ${agencyId})`}
                  </Typography>
                );
              })
            )}
          </Paper>
        </Box>
        {pendingAgencies.length !== 0 && (
          <Paper
            elevation={2}
            sx={{
              p: 2,
              height: 250,
              width: "12.5%",
              overflowY: "auto",
              border: "1px solid #ddd",
              borderRadius: 2,
            }}
          >
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ color: colors.alert }}
            >
              Pending Agencies
            </Typography>
            <Divider sx={{ mb: 1 }} />
            {pendingAgencies.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No pending agencies
              </Typography>
            ) : (
              pendingAgencies.map((agency, idx) => {
                const isClicked = pendingAgencyClicked.includes(agency);
                return (
                  <Typography
                    key={idx}
                    variant="body2"
                    sx={{
                      mb: 0.5,
                      cursor: "pointer",
                      backgroundColor: isClicked
                        ? "rgba(255, 235, 59, 0.7)"
                        : "transparent",
                    }}
                    onClick={() =>
                      toggleClickedItem(
                        pendingAgencyClicked,
                        setPendingAgencyClicked,
                        agency
                      )
                    }
                  >
                    {agency}
                  </Typography>
                );
              })
            )}
          </Paper>
        )}
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          padding: 2,
        }}
      >
        <Button
          variant="contained"
          sx={{ backgroundColor: colors.success, mt: 2 }}
          onClick={handleSave}
          loading={loading}
        >
          Save
        </Button>
      </Box>
    </Dialog>
  );
};

export default AddGroupingAgMk;
