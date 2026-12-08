
import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  AutoAwesome,
  ContentCopy,
  DescriptionOutlined,
  EditNote,
  History,
  MenuBook,
  Psychology,
  SettingsOutlined,
} from "@mui/icons-material";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

interface GenerateResponse {
  topic: string;
  content: string;
}

function App() {
  const [topic, setTopic] = useState("");
  const [article, setArticle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function generateArticle() {
    if (!topic.trim()) {
      setError("Please enter a topic before generating.");
      return;
    }

    setLoading(true);
    setError("");
    setArticle("");
    setCopied(false);

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ topic }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Article generation failed.");
      }

      const result = data as GenerateResponse;
      setArticle(result.content);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyArticle() {
    try {
      await navigator.clipboard.writeText(article);
      setCopied(true);
    } catch {
      setError("Unable to copy the article. Please copy it manually.");
    }
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F7F8FC" }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: 250,
          bgcolor: "#19182B",
          color: "white",
          p: 3,
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          flexShrink: 0,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} mb={6}>
          <Avatar
            variant="rounded"
            sx={{
              bgcolor: "#8067F5",
              width: 40,
              height: 40,
              borderRadius: 2,
            }}
          >
            <AutoAwesome />
          </Avatar>
          <Typography variant="h6" fontWeight={800}>
            ContentCraft
            <Box component="span" sx={{ color: "#A994FF" }}> AI</Box>
          </Typography>
        </Stack>

        <Typography
          variant="caption"
          sx={{ color: "#85839D", fontWeight: 700, letterSpacing: 1.5, mb: 2 }}
        >
          WORKSPACE
        </Typography>

        <Stack spacing={1}>
          <Button
            startIcon={<EditNote />}
            fullWidth
            sx={{
              justifyContent: "flex-start",
              bgcolor: "#302B50",
              color: "white",
              py: 1.3,
              "&:hover": { bgcolor: "#39335F" },
            }}
          >
            AI Writer
          </Button>

          <Button
            startIcon={<DescriptionOutlined />}
            fullWidth
            disabled
            sx={{ justifyContent: "flex-start", color: "#AAA8BD", py: 1.3 }}
          >
            My Documents
          </Button>

          <Button
            startIcon={<MenuBook />}
            fullWidth
            disabled
            sx={{ justifyContent: "flex-start", color: "#AAA8BD", py: 1.3 }}
          >
            Templates
          </Button>

          <Button
            startIcon={<History />}
            fullWidth
            disabled
            sx={{ justifyContent: "flex-start", color: "#AAA8BD", py: 1.3 }}
          >
            History
          </Button>
        </Stack>

        <Box sx={{ flexGrow: 1 }} />

        <Paper
          elevation={0}
          sx={{
            p: 2,
            bgcolor: "#25233B",
            color: "white",
            borderRadius: 3,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Psychology sx={{ color: "#A994FF" }} />
            <Typography fontSize={13} fontWeight={700}>
              Local AI Model
            </Typography>
          </Stack>
          <Typography fontSize={12} color="#B8B5CB" mt={1}>
            Qwen 3.5 4B
          </Typography>
          <Chip
            label="Connected"
            size="small"
            sx={{
              mt: 1.5,
              color: "#63D9A8",
              bgcolor: "#24473E",
              fontSize: 10,
            }}
          />
        </Paper>

        <Button
          startIcon={<SettingsOutlined />}
          sx={{ color: "#AAA8BD", justifyContent: "flex-start", mt: 2 }}
        >
          Settings
        </Button>
      </Box>

      {/* Main workspace */}
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        {/* Top navigation */}
        <Box
          sx={{
            height: 72,
            px: { xs: 2, md: 5 },
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "white",
            borderBottom: "1px solid #ECECF2",
          }}
        >
          <Typography color="text.secondary" fontSize={13}>
            Workspace / <strong>AI Writer</strong>
          </Typography>

          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Chip
              icon={<Box component="span" sx={{ color: "#21A67A !important" }}>●</Box>}
              label="Local AI"
              size="small"
              sx={{ bgcolor: "#E9F8F1", color: "#18865F", fontWeight: 600 }}
            />
            <Avatar sx={{ width: 34, height: 34, bgcolor: "#8067F5" }}>
              M
            </Avatar>
          </Stack>
        </Box>

        <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
          {/* Hero */}
          <Box textAlign="center" mb={5}>
            <Chip
              icon={<AutoAwesome />}
              label="YOUR AI-POWERED WRITING WORKSPACE"
              sx={{
                bgcolor: "#EEEAFE",
                color: "#7256E8",
                fontWeight: 700,
                letterSpacing: 0.5,
                mb: 2,
              }}
            />

            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                fontSize: { xs: 32, md: 46 },
                letterSpacing: -1.5,
                color: "#202039",
              }}
            >
              Turn your ideas into
              <Box component="span" sx={{ color: "#8067F5" }}>
                {" "}great content.
              </Box>
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ maxWidth: 580, mx: "auto", mt: 2, lineHeight: 1.8 }}
            >
              Create engaging articles and professional content with
              your own locally powered AI writing assistant.
            </Typography>
          </Box>

          {/* Editor and result */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "0.85fr 1.15fr" },
              gap: 3,
              alignItems: "start",
            }}
          >
            {/* Input card */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3.5 },
                border: "1px solid #ECECF3",
                borderRadius: 4,
                boxShadow: "0 10px 35px rgba(35,30,75,0.04)",
              }}
            >
              <Stack direction="row" justifyContent="space-between" mb={3}>
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Create new content
                  </Typography>
                  <Typography color="text.secondary" fontSize={13} mt={0.5}>
                    What would you like to write today?
                  </Typography>
                </Box>
                <AutoAwesome sx={{ color: "#8067F5", fontSize: 28 }} />
              </Stack>

              <Typography fontSize={12} fontWeight={700} mb={1}>
                YOUR TOPIC
              </Typography>

              <TextField
                fullWidth
                multiline
                minRows={6}
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Example: How artificial intelligence is transforming education..."
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    bgcolor: "#FAFAFD",
                    fontSize: 14,
                    lineHeight: 1.8,
                  },
                }}
              />

              <Stack direction="row" justifyContent="space-between" mt={1}>
                <Typography color="text.secondary" fontSize={11}>
                  Describe your idea in a few sentences.
                </Typography>
                <Typography color="text.secondary" fontSize={11}>
                  {topic.length} characters
                </Typography>
              </Stack>

              {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}

              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <AutoAwesome />
                  )
                }
                onClick={generateArticle}
                disabled={loading}
                sx={{
                  mt: 3,
                  py: 1.7,
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 14,
                  background: "linear-gradient(100deg, #8067F5, #6550D8)",
                  boxShadow: "0 7px 18px rgba(128,103,245,0.25)",
                  "&:hover": {
                    background: "linear-gradient(100deg, #7057E8, #5541C8)",
                  },
                }}
              >
                {loading ? "Generating your article..." : "Generate Article"}
              </Button>

              <Divider sx={{ my: 2.5 }} />

              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary" fontSize={11}>
                  Powered by Qwen 3.5 4B
                </Typography>
                <Typography color="success.main" fontSize={11}>
                  ● Private local generation
                </Typography>
              </Stack>
            </Paper>

            {/* Output card */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3.5 },
                minHeight: 450,
                border: "1px solid #ECECF3",
                borderRadius: 4,
                boxShadow: "0 10px 35px rgba(35,30,75,0.04)",
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                mb={2.5}
              >
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Your content
                  </Typography>
                  <Typography color="text.secondary" fontSize={13} mt={0.5}>
                    Your generated article will appear here.
                  </Typography>
                </Box>

                {article && (
                  <Tooltip title="Copy article">
                    <IconButton
                      onClick={copyArticle}
                      sx={{ color: "#8067F5", bgcolor: "#F1EEFF" }}
                    >
                      <ContentCopy />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>

              <Divider />

              {loading ? (
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={{ minHeight: 330 }}
                  spacing={2}
                >
                  <CircularProgress sx={{ color: "#8067F5" }} />
                  <Typography fontWeight={700}>
                    Creating your article...
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    Your local AI model is generating content.
                  </Typography>
                </Stack>
              ) : article ? (
                <Box sx={{ py: 2 }}>
                  {copied && (
                    <Alert severity="success" sx={{ mb: 2 }}>
                      Article copied to clipboard.
                    </Alert>
                  )}
                  <Typography
                    component="div"
                    sx={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      fontSize: 14,
                      lineHeight: 2,
                      color: "#42435A",
                    }}
                  >
                    {article}
                  </Typography>
                  <Button
                    onClick={copyArticle}
                    startIcon={<ContentCopy />}
                    sx={{ mt: 3, textTransform: "none" }}
                  >
                    Copy article
                  </Button>
                </Box>
              ) : (
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={{ minHeight: 330, textAlign: "center" }}
                  spacing={2}
                >
                  <Avatar
                    sx={{
                      width: 68,
                      height: 68,
                      bgcolor: "#F0EDFF",
                      color: "#8067F5",
                    }}
                  >
                    <AutoAwesome fontSize="large" />
                  </Avatar>
                  <Typography fontWeight={700}>
                    Your next great article starts here.
                  </Typography>
                  <Typography
                    color="text.secondary"
                    fontSize={13}
                    maxWidth={260}
                  >
                    Enter your topic and let ContentCraft AI turn your
                    idea into engaging content.
                  </Typography>
                </Stack>
              )}
            </Paper>
          </Box>

          <Typography
            textAlign="center"
            color="text.secondary"
            fontSize={11}
            mt={5}
          >
            ContentCraft AI · Built with React, Material UI, FastAPI and Ollama
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
