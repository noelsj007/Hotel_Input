/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Box, Button, IconButton } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { FloatLabel } from "primereact/floatlabel";
import { InputNumber } from "primereact/inputnumber";
import { MultiSelect } from "primereact/multiselect";
import { Checkbox } from "primereact/checkbox";

import { Delete as DeleteIcon } from "@mui/icons-material";

import { findClosestDate } from "../../../../Helper";
import { colors } from "../../../../Const";

const CreateMandatorySupplement = ({
  open,
  handleClose,
  form,
  fetchMandatorySupplement,
  showToast,
  toast,
}) => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));
  const ratesheetDateFrom = new Date(ratesheet.ValidFrom);
  const ratesheetDateTo = new Date(ratesheet.ValidTo);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusAddMandatory, setStatusAddMandatory] = useState(true);
  const [showDelete, setShowDelete] = useState(false);

  const [markup, setMarkup] = useState(ratesheet.Markup);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [sections, setSections] = useState([
    {
      id: 1,
      selectedMealPlan: null,
      excludeMeal: false,
      isWeb: true,
      values: {
        adultClaim: null,
        teenClaim: null,
        childClaim: null,
        infantClaim: null,
        adultCost: null,
        teenCost: null,
        childCost: null,
        infantCost: null,
      },
    },
  ]);

  const handleSave = async () => {
    setLoading(true);

    const newErrors = {
      selectedCategory: !selectedCategory,
      selectedDate: !selectedDate,
      sections: sections.map((section) => ({
        selectedMealPlan: section.selectedMealPlan === null,
      })),
    };

    setErrors(newErrors);

    const hasErrors =
      newErrors.selectedCategory ||
      newErrors.selectedDate ||
      newErrors.sections.some((section) => section.selectedMealPlan);

    if (hasErrors) {
      setLoading(false);
      return;
    }

    try {
      for (const section of sections) {
        const requestData = {
          RateSheet: ratesheet.RateSheetId,
          mandatory_category: selectedCategory,
          meal_plan: section.selectedMealPlan,
          exclude_meal: section.excludeMeal,
          is_web: section.isWeb,
          claim_adult_rate: section.values.adultClaim || 0,
          claim_teen_rate: section.values.teenClaim || 0,
          claim_child_rate: section.values.childClaim || 0,
          claim_infant_rate: section.values.infantClaim || 0,
          cost_adult_rate: section.values.adultCost || 0,
          cost_teen_rate: section.values.teenCost || 0,
          cost_child_rate: section.values.childCost || 0,
          cost_infant_rate: section.values.infantCost || 0,
          date_available: selectedDate.toLocaleDateString("en-CA"),
        };

        const response = await axiosInstance.post(
          "/accom/MandatorySupplement",
          requestData
        );
        if (response.status !== 201) {
          setStatusAddMandatory(false);
        }
      }
      if (statusAddMandatory === true) {
        fetchMandatorySupplement();
        showToast(toast, "success", "Success", "Compulsory Supplement created");
        handleClose();
      } else {
        showToast(toast, "error", "Error", "An error occured");
      }
    } catch (error) {
      console.error("Error saving data:", error);
      showToast(toast, "error", "Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeCategory = (e) => {
    setSelectedCategory(e.value);
    const res = form.mandatory_category.options.find(
      (event) => event.value === e.value
    );
    if (res.day != null && res.month != null) {
      const date = findClosestDate(
        ratesheetDateFrom,
        ratesheetDateTo,
        res.day,
        res.month
      );
      setSelectedDate(date);
    }
  };

  const handleMealPlanChange = (index, value) => {
    setSections((prevSections) =>
      prevSections.map((section, i) =>
        i === index ? { ...section, selectedMealPlan: value } : section
      )
    );
  };

  const handleCheckboxChange = (index, key, value) => {
    setSections((prevSections) => {
      const newSections = [...prevSections];
      newSections[index] = { ...newSections[index], [key]: value };
      return newSections;
    });
  };

  const handlePrice = (index, key, value) => {
    setSections((prevSections) =>
      prevSections.map((section, i) => {
        if (i === index) {
          const newValues = { ...section.values, [key]: value };

          if (key.includes("Claim")) {
            const type = key.replace("Claim", "");
            const claim = value || 0;
            const newCost = claim - claim * (markup / 100);
            newValues[`${type}Cost`] = parseFloat(newCost.toFixed(2));
          }

          return { ...section, values: newValues };
        }
        return section;
      })
    );
  };

  const toggleDeleteMode = () => {
    setShowDelete((prev) => !prev);
  };

  const addSection = () => {
    setSections((prevSections) => [
      ...prevSections,
      {
        id: prevSections.length + 1,
        selectedMealPlan: null,
        values: {
          adultClaim: null,
          teenClaim: null,
          childClaim: null,
          infantClaim: null,
          adultCost: null,
          teenCost: null,
          childCost: null,
          infantCost: null,
        },
        isWeb: true,
        ExcludeMeal: false,
      },
    ]);
  };

  const removeSection = (index) => {
    if (sections.length > 1) {
      setSections((prevSections) => prevSections.filter((_, i) => i !== index));
    }
  };

  return (
    <Dialog
      header="Compulsory Supplement"
      visible={open}
      style={{ width: "80%", height: "70%" }}
      onHide={() => {
        if (!open) return;
        handleClose(false);
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <Box
          className="Body"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            flexGrow: 1,
            overflowY: "auto",
          }}
        >
          <Box className="GeneralInfo" sx={{ display: "flex", gap: 2 }}>
            <Dropdown
              value={selectedCategory}
              onChange={(e) => handleChangeCategory(e)}
              options={form.mandatory_category.options}
              optionLabel="label"
              placeholder="Select Compulsory Category"
              style={{
                flex: 1,
                border: errors.selectedCategory
                  ? `1px solid ${colors.alert}`
                  : ``,
              }}
            />
            <Calendar
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.value)}
              showIcon
              dateFormat="yy/mm/dd"
              placeholder="Compulsory Supplement Date"
              minDate={ratesheetDateFrom}
              maxDate={ratesheetDateTo}
              style={{
                flex: 1,
                border: errors.selectedDate ? `1px solid ${colors.alert}` : ``,
              }}
            />
            <FloatLabel>
              <InputNumber
                id="markup-input"
                value={markup}
                onValueChange={(e) => setMarkup(e.value)}
                mode="decimal"
                suffix="%"
                minFractionDigits={2}
                maxFractionDigits={2}
              />
              <label htmlFor="markup-input">Markup</label>
            </FloatLabel>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
              gap: 2,
            }}
          >
            {sections.map((section, index) => (
              <Box
                key={section.id}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  border: "1px solid #ddd",
                  padding: 2,
                  borderRadius: 2,
                  position: "relative",
                  opacity: showDelete ? 0.5 : 1,
                }}
              >
                <MultiSelect
                  style={{
                    width: "100%",
                    border: errors?.sections?.[index]?.selectedMealPlan
                      ? `1px solid ${colors.alert}`
                      : "",
                  }}
                  value={section.selectedMealPlan || []}
                  onChange={(e) => handleMealPlanChange(index, e.value)}
                  options={form.meal_plan.options}
                  optionLabel="label"
                  placeholder="Select Compulsory Supplement"
                />
                <Box sx={{ display: "flex", flex: "row", gap: 3 }}>
                  <Box
                    key="Claim"
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    {["Adult", "Teen", "Child", "Infant"].map((group) => {
                      const key = `${group.toLowerCase()}Claim`;
                      return (
                        <FloatLabel key={key}>
                          <InputNumber
                            id={`${key}-${index}`}
                            value={section.values[key]}
                            onValueChange={(e) =>
                              handlePrice(index, key, e.value)
                            }
                            minFractionDigits={2}
                          />
                          <label
                            htmlFor={`${key}-${index}`}
                          >{`${group} Claim`}</label>
                        </FloatLabel>
                      );
                    })}
                  </Box>
                  <Box
                    key="Cost"
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    {["Adult", "Teen", "Child", "Infant"].map((group) => {
                      const key = `${group.toLowerCase()}Cost`;
                      return (
                        <FloatLabel key={key}>
                          <InputNumber
                            id={`${key}-${index}`}
                            value={section.values[key]}
                            onValueChange={(e) =>
                              handlePrice(index, key, e.value)
                            }
                            minFractionDigits={2}
                          />
                          <label
                            htmlFor={`${key}-${index}`}
                          >{`${group} Cost`}</label>
                        </FloatLabel>
                      );
                    })}
                  </Box>
                </Box>

                <Box
                  className="Checkbox"
                  sx={{ display: "flex", flexDirection: "row", gap: 2 }}
                >
                  <Box>
                    <Checkbox
                      style={{ marginRight: 4 }}
                      checked={section.isWeb}
                      onChange={(e) =>
                        handleCheckboxChange(index, "isWeb", e.target.checked)
                      }
                    />
                    <label htmlFor="is_web">Is Web</label>
                  </Box>
                  <Box>
                    <Checkbox
                      style={{ marginRight: 4 }}
                      checked={section.excludeMeal}
                      onChange={(e) =>
                        handleCheckboxChange(
                          index,
                          "excludeMeal",
                          e.target.checked
                        )
                      }
                    />
                    <label htmlFor="exclude_meal">Exclude Meal</label>
                  </Box>
                </Box>
                {showDelete && sections.length > 1 && (
                  <IconButton
                    onClick={() => removeSection(index)}
                    sx={{
                      position: "absolute",
                      top: 150,
                      left: 200,
                      color: colors.alert,
                    }}
                  >
                    <DeleteIcon fontSize="large" />
                  </IconButton>
                )}
              </Box>
            ))}
          </Box>
          <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
            <Button
              variant="outlined"
              sx={{ color: colors.alert, borderColor: colors.alert }}
              onClick={toggleDeleteMode}
              disabled={sections.length === 1}
            >
              {showDelete ? "Cancel Delete" : "Delete"}
            </Button>
            <Button
              variant="outlined"
              onClick={addSection}
              sx={{ color: colors.primary, borderColor: colors.primary }}
            >
              Add
            </Button>
          </Box>
        </Box>
        <Box
          className="action"
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            marginTop: "auto",
          }}
        >
          <Button
            variant="contained"
            sx={{ backgroundColor: colors.success }}
            onClick={handleSave}
            loading={loading}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
};

export default CreateMandatorySupplement;
