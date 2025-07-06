import { useRef, useState } from "react";
import axios from "axios";

import { Box, Button } from "@mui/material";
import { FileUpload } from "primereact/fileupload";
import { Toast } from "primereact/toast";
import { Dropdown } from 'primereact/dropdown';        

import { colors } from "../Const";

import ResaBotTabView from "../components/ResaBot/TabView";

const ResaBot = () => {
  const toast = useRef(null);

  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [agencyCode, setAgencyCode] = useState(null);

  const agencyOptions = [
    {agencyName: "Alpitour", agencyCode: "ALP"},
    {agencyName: "Dertour", agencyCode: "DT"}
  ];

  const onUpload = (e) => {
    setUploadedFile(e.files[0]);
  };

  const handleSend = async () => {
    setLoading(true);

    const formData = new FormData();
    formData.append("excel_file", uploadedFile);

    try {
      const response = await axios.post("/api/v2/reservationBot/PreprocessTransfer", formData,
        {
          params: {
            agency_code: agencyCode.agencyCode
          }
        }
      );
      if (response.status === 200){
        console.log(response)
        setData(response.data)
      } else {
        toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "A error occured",
        });
      }
    } catch (error) {
      console.error(error);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "A error occured",
      });
    } finally {
        setLoading(false);
    }
  };

  return (
    <Box>
        <Toast ref={toast} />
        { !data &&
            <Box 
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                backgroundColor:"white",
                height: "100vh"
              }}
            > 
              <Box
                className="SearchBox"
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 2,
                  border: "4px solid #ccc",
                  padding: 4,
                  borderRadius: 2,
                  width: "20%", 
                  marginTop: "10%"
                }}
              >
                <Dropdown 
                  value={agencyCode} 
                  onChange={(e) => setAgencyCode(e.value)} 
                  options={agencyOptions} 
                  optionLabel="agencyName" 
                  placeholder="Select a Agency" 
                  style={{width: "100%"}}
                />
                <FileUpload
                    auto 
                    mode="basic"
                    name="file"
                    accept=".xls,.xlsx"
                    customUpload
                    uploadHandler={onUpload}
                    chooseLabel="Uploader Excel"
                    disabled={loading || !!uploadedFile}
                />
                <Button 
                    sx={{color: colors.primary, borderColor: colors.primary}}
                    variant="outlined" 
                    onClick={handleSend} 
                    disabled={!uploadedFile}
                    loading={loading}
                    style={{width: "100%"}}
                    >
                        Upload & Process
                </Button>
              </Box>
            </Box>
        }
        { !!data &&
          <ResaBotTabView data={data} toast={toast} agencyCode={agencyCode}/>
        }
    </Box>
  );
};

export default ResaBot;
