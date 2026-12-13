
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
} from "@mui/material";

import {
  Add,
  AutoAwesome,
  Brightness4,
  Brightness7,
  ContentCopy,
  DeleteOutline,
  DownloadOutlined,
  EditNote,
  History,
  Menu as MenuIcon,
  MenuBook,
  Psychology,
} from "@mui/icons-material";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const HISTORY_KEY = "contentcraft-history-v1";

interface GenerateResponse {
  topic: string;
  content_type: string;
  tone: string;
  length: string;
  audience: string;
  content: string;
}

interface HistoryItem extends GenerateResponse {
  id: string;
  createdAt: string;
}

type Page = "writer" | "history" | "templates";

const CONTENT_TYPES = [
  "Blog Post",
  "Essay",
  "Social Media Post",
  "Product Description",
];

const TONES = [
  "Professional",
  "Friendly",
  "Persuasive",
  "Academic",
  "Creative",
];

const LENGTHS = ["Short", "Medium", "Long"];

const AUDIENCES = [
  "Beginners",
  "Students",
  "Professionals",
  "General Readers",
];

const TEMPLATES = [
  {
    title: "Technology Blog",
    description: "Write an informative technology blog article.",
    topic: "The latest trends in artificial intelligence",
    type: "Blog Post",
    tone: "Professional",
  },
  {
    title: "Educational Essay",
    description: "Create a structured educational essay.",
    topic: "The importance of learning programming",
    type: "Essay",
    tone: "Academic",
  },
  {
    title: "Social Media Content",
    description: "Create engaging social media content.",
    topic: "Why learning new skills is important",
    type: "Social Media Post",
    tone: "Friendly",
  },
  {
    title: "Product Marketing",
    description: "Create persuasive product descriptions.",
    topic: "A modern productivity application",
    type: "Product Description",
    tone: "Persuasive",
  },
];

function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    ) as HistoryItem[];
  } catch {
    return [];
  }
}

function App() {
  const [mode, setMode] = useState<"light" | "dark">(
    () =>
      localStorage.getItem("contentcraft-theme") === "dark"
        ? "dark"
        : "light"
  );

  const [page, setPage] = useState<Page>("writer");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [topic, setTopic] = useState("");
  const [contentType, setContentType] = useState("Blog Post");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("Medium");
  const [audience, setAudience] = useState("General Readers");

  const [article, setArticle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);

  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);

  const dark = mode === "dark";

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: "#2563EB",
            light: "#60A5FA",
            dark: "#1D4ED8",
          },
          background: dark
            ? {
                default: "#0B1220",
                paper: "#111C2E",
              }
            : {
                default: "#F3F6FC",
                paper: "#FFFFFF",
              },
          text: dark
            ? {
                primary: "#F8FAFC",
                secondary: "#A8B5C7",
              }
            : {
                primary: "#111827",
                secondary: "#64748B",
              },
          divider: dark ? "#263449" : "#E5EAF3",
        },
        shape: {
          borderRadius: 12,
        },
        typography: {
          fontFamily: '"DM Sans", "Roboto", "Arial", sans-serif',
          h4: {
            fontWeight: 800,
          },
          h5: {
            fontWeight: 800,
          },
          h6: {
            fontWeight: 700,
          },
          button: {
            textTransform: "none",
            fontWeight: 700,
          },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: "none",
                fontWeight: 700,
                borderRadius: 10,
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundImage: "none",
              },
            },
          },
        },
      }),
    [mode, dark]
  );

  useEffect(() => {
    localStorage.setItem("contentcraft-theme", mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(history)
    );
  }, [history]);

  async function generateArticle() {
    if (!topic.trim()) {
      setError("Please enter a topic before generating.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setArticle("");
    setCopied(false);

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: topic.trim(),
          content_type: contentType,
          tone,
          length,
          audience,
        }),
      });

      const data = (await response.json()) as GenerateResponse & {
        detail?: string;
      };

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate content. Please try again."
        );
      }

      if (!data.content) {
        throw new Error("The AI service returned empty content.");
      }

      setArticle(data.content);

      const newItem: HistoryItem = {
        ...data,
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      setHistory((previous) => [newItem, ...previous]);

      setSuccess("Your content has been generated successfully.");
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
    if (!article) return;

    try {
      await navigator.clipboard.writeText(article);
      setCopied(true);
      setSuccess("Content copied to clipboard.");
    } catch {
      setError("Unable to copy content. Please select and copy it manually.");
    }
  }

  function downloadArticle() {
    if (!article) return;

    const blob = new Blob([article], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "contentcraft-article.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  function deleteHistoryItem(id: string) {
    setHistory((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function openHistoryItem(item: HistoryItem) {
    setTopic(item.topic);
    setContentType(item.content_type);
    setTone(item.tone);
    setLength(item.length);
    setAudience(item.audience);
    setArticle(item.content);
    setError("");
    setSuccess("");
    setPage("writer");
  }

  function useTemplate(template: (typeof TEMPLATES)[number]) {
    setTopic(template.topic);
    setContentType(template.type);
    setTone(template.tone);
    setLength("Medium");
    setAudience("General Readers");
    setArticle("");
    setError("");
    setSuccess("Template applied. You can now generate your content.");
    setPage("writer");
  }

  const navigation = [
    {
      id: "writer" as Page,
      label: "AI Writer",
      icon: <EditNote />,
    },
    {
      id: "history" as Page,
      label: "Content History",
      icon: <History />,
    },
    {
      id: "templates" as Page,
      label: "Writing Templates",
      icon: <MenuBook />,
    },
  ];

  const sidebar = (
    <Box
      sx={{
        width: 250,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        p: 2.5,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.5} mb={4}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            bgcolor: "primary.main",
            display: "grid",
            placeItems: "center",
            color: "#fff",
          }}
        >
          <AutoAwesome />
        </Box>

        <Box>
          <Typography fontWeight={800} fontSize={17}>
            ContentCraft
          </Typography>
          <Typography variant="caption" color="text.secondary">
            AI Writing Studio
          </Typography>
        </Box>
      </Stack>

      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ mb: 1, pl: 1 }}
      >
        WORKSPACE
      </Typography>

      <Stack spacing={0.8}>
        {navigation.map((item) => (
          <Button
            key={item.id}
            fullWidth
            startIcon={item.icon}
            onClick={() => {
              setPage(item.id);
              setMobileOpen(false);
              setError("");
              setSuccess("");
            }}
            variant={page === item.id ? "contained" : "text"}
            color={page === item.id ? "primary" : "inherit"}
            sx={{
              justifyContent: "flex-start",
              py: 1.3,
              px: 1.5,
              color:
                page === item.id
                  ? "#fff"
                  : "text.secondary",
              bgcolor:
                page === item.id
                  ? "primary.main"
                  : "transparent",
              "&:hover": {
                bgcolor:
                  page === item.id
                    ? "primary.dark"
                    : "action.hover",
              },
            }}
          >
            {item.label}
          </Button>
        ))}
      </Stack>

      <Box sx={{ flexGrow: 1 }} />

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderColor: "divider",
          bgcolor: "background.default",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Psychology color="primary" />
          <Typography fontWeight={700} fontSize={14}>
            AI Powered
          </Typography>
        </Stack>

        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          mt={1}
        >
          Create high-quality content with your AI writing assistant.
        </Typography>

        <Chip
          label="ContentCraft AI"
          size="small"
          color="primary"
          variant="outlined"
          sx={{ mt: 1.5 }}
        />
      </Paper>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          bgcolor: "background.default",
        }}
      >
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            width: 250,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: 250,
              boxSizing: "border-box",
              borderRight: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            },
          }}
        >
          {sidebar}
        </Drawer>

        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: 250,
              bgcolor: "background.paper",
            },
          }}
        >
          {sidebar}
        </Drawer>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <AppBar
            position="sticky"
            elevation={0}
            color="inherit"
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Toolbar sx={{ minHeight: "70px !important" }}>
              <IconButton
                onClick={() => setMobileOpen(true)}
                sx={{ display: { md: "none" }, mr: 1 }}
              >
                <MenuIcon />
              </IconButton>

              <Box sx={{ flexGrow: 1 }}>
                <Typography fontWeight={800}>
                  {page === "writer"
                    ? "AI Writer"
                    : page === "history"
                      ? "Content History"
                      : "Writing Templates"}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Your intelligent content creation workspace
                </Typography>
              </Box>

              <Tooltip title={dark ? "Light mode" : "Dark mode"}>
                <IconButton
                  onClick={() =>
                    setMode(dark ? "light" : "dark")
                  }
                  color="primary"
                >
                  {dark ? <Brightness7 /> : <Brightness4 />}
                </IconButton>
              </Tooltip>
            </Toolbar>
          </AppBar>

          <Container
            maxWidth="xl"
            sx={{ py: { xs: 3, md: 4 } }}
          >
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => setError("")}
              >
                {error}
              </Alert>
            )}

            {success && (
              <Alert
                severity="success"
                sx={{ mb: 2 }}
                onClose={() => setSuccess("")}
              >
                {success}
              </Alert>
            )}

            {page === "writer" && (
              <Stack spacing={3}>
                <Box>
                  <Chip
                    icon={<AutoAwesome />}
                    label="AI CONTENT GENERATOR"
                    color="primary"
                    variant="outlined"
                    sx={{ mb: 2 }}
                  />

                  <Typography variant="h4" gutterBottom>
                    Create something amazing.
                  </Typography>

                  <Typography color="text.secondary">
                    Turn your ideas into professional content with
                    ContentCraft AI.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      lg: "minmax(0, 1fr) minmax(0, 1fr)",
                    },
                    gap: 3,
                    alignItems: "start",
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2, md: 3 },
                      border: 1,
                      borderColor: "divider",
                    }}
                  >
                    <Stack spacing={2.5}>
                      <Box>
                        <Typography variant="h6">
                          Content settings
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Describe what you want the AI to write.
                        </Typography>
                      </Box>

                      <TextField
                        label="What would you like to write about?"
                        placeholder="Example: The future of artificial intelligence..."
                        value={topic}
                        onChange={(event) =>
                          setTopic(event.target.value)
                        }
                        multiline
                        minRows={4}
                        fullWidth
                        inputProps={{ maxLength: 2000 }}
                        helperText={`${topic.length}/2000 characters`}
                      />

                      <FormControl fullWidth>
                        <InputLabel>Content type</InputLabel>
                        <Select
                          value={contentType}
                          label="Content type"
                          onChange={(event) =>
                            setContentType(event.target.value)
                          }
                        >
                          {CONTENT_TYPES.map((value) => (
                            <MenuItem key={value} value={value}>
                              {value}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <FormControl fullWidth>
                        <InputLabel>Writing tone</InputLabel>
                        <Select
                          value={tone}
                          label="Writing tone"
                          onChange={(event) =>
                            setTone(event.target.value)
                          }
                        >
                          {TONES.map((value) => (
                            <MenuItem key={value} value={value}>
                              {value}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <FormControl fullWidth>
                        <InputLabel>Content length</InputLabel>
                        <Select
                          value={length}
                          label="Content length"
                          onChange={(event) =>
                            setLength(event.target.value)
                          }
                        >
                          {LENGTHS.map((value) => (
                            <MenuItem key={value} value={value}>
                              {value}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <FormControl fullWidth>
                        <InputLabel>Target audience</InputLabel>
                        <Select
                          value={audience}
                          label="Target audience"
                          onChange={(event) =>
                            setAudience(event.target.value)
                          }
                        >
                          {AUDIENCES.map((value) => (
                            <MenuItem key={value} value={value}>
                              {value}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        onClick={generateArticle}
                        disabled={loading || !topic.trim()}
                        startIcon={
                          loading ? (
                            <CircularProgress
                              size={18}
                              color="inherit"
                            />
                          ) : (
                            <AutoAwesome />
                          )
                        }
                        sx={{ py: 1.5 }}
                      >
                        {loading
                          ? "Generating content..."
                          : "Generate Content"}
                      </Button>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        textAlign="center"
                      >
                        AI-generated content may need review before
                        publication.
                      </Typography>
                    </Stack>
                  </Paper>

                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2, md: 3 },
                      border: 1,
                      borderColor: "divider",
                      minHeight: 520,
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1}
                      mb={2}
                    >
                      <Box>
                        <Typography variant="h6">
                          Your generated content
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Your result will appear here.
                        </Typography>
                      </Box>

                      {article && (
                        <Stack direction="row" spacing={0.5}>
                          <Tooltip title="Copy content">
                            <IconButton
                              color="primary"
                              onClick={copyArticle}
                            >
                              <ContentCopy />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Download as text">
                            <IconButton
                              color="primary"
                              onClick={downloadArticle}
                            >
                              <DownloadOutlined />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      )}
                    </Stack>

                    <Divider sx={{ mb: 2 }} />

                    {loading ? (
                      <Stack
                        alignItems="center"
                        justifyContent="center"
                        spacing={2}
                        sx={{ minHeight: 350 }}
                      >
                        <CircularProgress />
                        <Typography color="text.secondary">
                          Your AI assistant is writing...
                        </Typography>
                      </Stack>
                    ) : article ? (
                      <Box>
                        <Stack
                          direction="row"
                          spacing={1}
                          mb={2}
                          flexWrap="wrap"
                        >
                          <Chip
                            size="small"
                            label={contentType}
                            color="primary"
                          />
                          <Chip
                            size="small"
                            label={tone}
                            variant="outlined"
                          />
                          {copied && (
                            <Chip
                              size="small"
                              label="Copied"
                              color="success"
                            />
                          )}
                        </Stack>

                        <Typography
                          sx={{
                            whiteSpace: "pre-wrap",
                            lineHeight: 1.9,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {article}
                        </Typography>
                      </Box>
                    ) : (
                      <Stack
                        alignItems="center"
                        justifyContent="center"
                        spacing={2}
                        sx={{
                          minHeight: 350,
                          textAlign: "center",
                        }}
                      >
                        <Box
                          sx={{
                            width: 75,
                            height: 75,
                            borderRadius: "50%",
                            bgcolor: "action.hover",
                            display: "grid",
                            placeItems: "center",
                            color: "primary.main",
                          }}
                        >
                          <AutoAwesome sx={{ fontSize: 36 }} />
                        </Box>

                        <Typography fontWeight={700}>
                          Ready to create?
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          maxWidth={260}
                        >
                          Enter your topic, select your preferences,
                          and generate your first article.
                        </Typography>
                      </Stack>
                    )}
                  </Paper>
                </Box>
              </Stack>
            )}

            {page === "history" && (
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h4" gutterBottom>
                    Your content history
                  </Typography>
                  <Typography color="text.secondary">
                    Review and reuse your previously generated content.
                  </Typography>
                </Box>

                {history.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 5,
                      textAlign: "center",
                      border: 1,
                      borderColor: "divider",
                    }}
                  >
                    <History
                      color="primary"
                      sx={{ fontSize: 45, mb: 1 }}
                    />
                    <Typography variant="h6">
                      No content yet
                    </Typography>
                    <Typography color="text.secondary" mb={2}>
                      Your generated articles will appear here.
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => setPage("writer")}
                    >
                      Start writing
                    </Button>
                  </Paper>
                ) : (
                  <Stack spacing={2}>
                    {history.map((item) => (
                      <Paper
                        key={item.id}
                        elevation={0}
                        sx={{
                          p: 2.5,
                          border: 1,
                          borderColor: "divider",
                        }}
                      >
                        <Stack
                          direction={{
                            xs: "column",
                            sm: "row",
                          }}
                          justifyContent="space-between"
                          spacing={2}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="h6"
                              sx={{ overflowWrap: "anywhere" }}
                            >
                              {item.topic}
                            </Typography>

                            <Stack
                              direction="row"
                              spacing={1}
                              flexWrap="wrap"
                              mt={1}
                            >
                              <Chip
                                size="small"
                                label={item.content_type}
                                color="primary"
                              />
                              <Chip
                                size="small"
                                label={item.tone}
                                variant="outlined"
                              />
                            </Stack>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              mt={1}
                            >
                              {new Date(
                                item.createdAt
                              ).toLocaleString()}
                            </Typography>
                          </Box>

                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                          >
                            <Button
                              variant="outlined"
                              onClick={() => openHistoryItem(item)}
                            >
                              Open
                            </Button>

                            <Tooltip title="Delete">
                              <IconButton
                                color="error"
                                onClick={() =>
                                  deleteHistoryItem(item.id)
                                }
                              >
                                <DeleteOutline />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </Stack>
            )}

            {page === "templates" && (
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h4" gutterBottom>
                    Writing templates
                  </Typography>
                  <Typography color="text.secondary">
                    Start faster with ready-to-use writing ideas.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                      lg: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 2.5,
                  }}
                >
                  {TEMPLATES.map((template) => (
                    <Paper
                      key={template.title}
                      elevation={0}
                      sx={{
                        p: 3,
                        border: 1,
                        borderColor: "divider",
                      }}
                    >
                      <Box
                        sx={{
                          width: 45,
                          height: 45,
                          borderRadius: 2,
                          bgcolor: "action.hover",
                          color: "primary.main",
                          display: "grid",
                          placeItems: "center",
                          mb: 2,
                        }}
                      >
                        <MenuBook />
                      </Box>

                      <Typography variant="h6" gutterBottom>
                        {template.title}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        variant="body2"
                        mb={2}
                      >
                        {template.description}
                      </Typography>

                      <Stack
                        direction="row"
                        spacing={1}
                        mb={2}
                        flexWrap="wrap"
                      >
                        <Chip
                          size="small"
                          label={template.type}
                          color="primary"
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={template.tone}
                          variant="outlined"
                        />
                      </Stack>

                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<Add />}
                        onClick={() => useTemplate(template)}
                      >
                        Use template
                      </Button>
                    </Paper>
                  ))}
                </Box>
              </Stack>
            )}

            <Box
              sx={{
                mt: 5,
                pt: 2,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                textAlign="center"
                display="block"
              >
                ContentCraft AI · AI-powered content creation
              </Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
