/* eslint-disable react/prop-types */
import { Box, Typography, Button, IconButton } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { Collapse, InputNumber } from "antd";
import { colors } from "../../../Const";

const InputCombinationPax = ({
  combinations = [],
  handleCombinationChange,
  errorStatus = false,
}) => {
  // Plus de gestion d'état pour activeKey

  const handleAddCombination = () => {
    const newCombination = {
      Adult: 0,
      Teen: 0,
      Child: 0,
      Infant: 0,
      SharingPax: [],
    };
    handleCombinationChange("ADD", newCombination);
  };

  const handleAddSharingPax = (index) => {
    const updated = {
      ...combinations[index],
      SharingPax: [
        ...(combinations[index].SharingPax || []),
        { Adult: 0, Teen: 0, Child: 0, Infant: 0 },
      ],
    };
    handleCombinationChange("UPDATE", updated, index);
  };

  const handleDeleteCombination = (index) => {
    handleCombinationChange("DELETE", null, index);
  };

  const handleDeleteSharingPax = (cIdx, sIdx) => {
    const updated = {
      ...combinations[cIdx],
      SharingPax: combinations[cIdx].SharingPax.filter(
        (_, idx) => idx !== sIdx
      ),
    };
    handleCombinationChange("UPDATE", updated, cIdx);
  };

  const handleUpdateValue = (index, key, value, sharingIndex = null) => {
    if (sharingIndex !== null) {
      const updatedSharing = [...(combinations[index].SharingPax || [])];
      updatedSharing[sharingIndex] = {
        ...updatedSharing[sharingIndex],
        [key]: value,
      };
      handleCombinationChange(
        "UPDATE",
        { ...combinations[index], SharingPax: updatedSharing },
        index
      );
    } else {
      handleCombinationChange(
        "UPDATE",
        { ...combinations[index], [key]: value },
        index
      );
    }
  };

  const paxKeys = ["Adult", "Teen", "Child", "Infant"];
  const allKeys = combinations.map((_, idx) => String(idx));

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="h6">Pax Combinations</Typography>
        <Button
          variant="contained"
          sx={{ backgroundColor: errorStatus ? colors.alert : colors.primary }}
          startIcon={<AddIcon />}
          size="small"
          onClick={handleAddCombination}
        >
          Add More Combinations
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
          alignItems: "start",
        }}
      >
        {combinations.length === 0 ? (
          <Typography color="text.secondary" sx={{ pl: 2 }}>
            No combinations yet.
          </Typography>
        ) : (
          combinations.map((combination, index) => (
            <Collapse
              key={index}
              activeKey={allKeys}
              items={[
                {
                  key: String(index),
                  label: `Combination ${index + 1} ( Adults: ${
                    combination.Adult
                  }, Teens: ${combination.Teen}, Children: ${
                    combination.Child
                  }, Infants: ${combination.Infant} )`,
                  children: (
                    <>
                      <Box
                        sx={{ display: "flex", gap: 2, alignItems: "center" }}
                      >
                        {paxKeys.map((key) => (
                          <Box key={key}>
                            <Typography sx={{ fontSize: 12 }}>{key}</Typography>
                            <InputNumber
                              min={0}
                              max={20}
                              value={combination[key]}
                              onChange={(val) =>
                                handleUpdateValue(index, key, val)
                              }
                              aria-label={`${key} Pax`}
                            />
                          </Box>
                        ))}

                        <Box sx={{ display: "flex", flexDirection: "row" }}>
                          <IconButton
                            sx={{ mt: 2, color: colors.primary }}
                            onClick={() => handleAddSharingPax(index)}
                          >
                            <AddIcon />
                          </IconButton>
                          <IconButton
                            sx={{ mt: 2, color: colors.alert }}
                            onClick={() => handleDeleteCombination(index)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>

                      {/* Sharing Pax */}
                      {combination.SharingPax?.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" sx={{ mb: 1 }}>
                            Sharing Pax:
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 2,
                            }}
                          >
                            {combination.SharingPax.map((sharing, sIdx) => (
                              <Box
                                key={sIdx}
                                sx={{
                                  display: "flex",
                                  gap: 2,
                                  pl: 3,
                                  alignItems: "center",
                                }}
                              >
                                {paxKeys.map((key) => (
                                  <Box key={key}>
                                    <Typography sx={{ fontSize: 12 }}>
                                      {key}
                                    </Typography>
                                    <InputNumber
                                      min={0}
                                      max={20}
                                      value={sharing[key]}
                                      onChange={(val) =>
                                        handleUpdateValue(index, key, val, sIdx)
                                      }
                                      aria-label={`${key} Sharing Pax`}
                                    />
                                  </Box>
                                ))}
                                <IconButton
                                  sx={{ ml: 2, pt: 2, color: colors.alert }}
                                  onClick={() =>
                                    handleDeleteSharingPax(index, sIdx)
                                  }
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      )}
                    </>
                  ),
                },
              ]}
            />
          ))
        )}
      </Box>
    </Box>
  );
};

export default InputCombinationPax;
