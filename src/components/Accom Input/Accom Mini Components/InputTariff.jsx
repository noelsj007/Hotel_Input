import { Box } from "@mui/material";
import { FloatLabel } from "primereact/floatlabel";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";

const InputTariff = ({
  tariffValues,
  handleTariffUpdate,
  room,
  occupancy,
  ratesheet,
  markup,
}) => {
  return (
    <Box
      className="Tariff"
      sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}
    >
      <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
        {["Adult", "Teen", "Child", "Infant"].map((group) => {
          const key = `${group.toLowerCase()}Cost`;
          const tariff = tariffValues.find(
            (t) => t.room === room.value && t.occupancy === occupancy.value
          );
          return (
            <FloatLabel key={`${key}-${room.value}-${occupancy.value}`}>
              <InputNumber
                id={`${key}-${room.value}-${occupancy.value}`}
                // value={tariffValues.find(tariff => tariff.room === room.value && tariff.occupancy === occupancy.value)?.[key] || null}
                value={tariff?.[key] !== undefined ? tariff[key] : null}
                onValueChange={(e) =>
                  handleTariffUpdate({
                    roomValue: room.value,
                    occupancyValue: occupancy.value,
                    key,
                    value: e.value,
                    markup,
                  })
                }
                minFractionDigits={2}
              />
              <label
                htmlFor={`${key}-${room.value}-${occupancy.value}`}
              >{`${group} Cost`}</label>
            </FloatLabel>
          );
        })}
        <InputText value={ratesheet.CurrencyCost} disabled />
      </Box>

      <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
        {["Adult", "Teen", "Child", "Infant"].map((group) => {
          const key = `${group.toLowerCase()}Claim`;
          const tariff = tariffValues.find(
            (t) => t.room === room.value && t.occupancy === occupancy.value
          );
          return (
            <FloatLabel key={`${key}-${room.value}-${occupancy.value}`}>
              <InputNumber
                id={`${key}-${room.value}-${occupancy.value}`}
                // value={tariffValues.find(tariff => tariff.room === room.value && tariff.occupancy === occupancy.value)?.[key] || null}
                value={tariff?.[key] !== undefined ? tariff[key] : null}
                onValueChange={(e) =>
                  handleTariffUpdate({
                    roomValue: room.value,
                    occupancyValue: occupancy.value,
                    key,
                    value: e.value,
                    markup,
                  })
                }
                minFractionDigits={2}
              />
              <label
                htmlFor={`${key}-${room.value}-${occupancy.value}`}
              >{`${group} Claim`}</label>
            </FloatLabel>
          );
        })}
        <InputText value={ratesheet.CurrencyClaim} disabled />
      </Box>
    </Box>
  );
};

export default InputTariff;
