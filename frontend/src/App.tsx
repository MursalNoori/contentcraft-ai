import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import TemplateLibrary from "./features/templates/components/TemplateLibrary";
import type { Template } from "./features/templates/types";

import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  CssBaseline,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Switch,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import type { SelectChangeEvent } from "@mui/material/Select";

import {
  AutoAwesome,
  Article,
  ArticleOutlined,
  ArrowForward,
  CheckCircleOutline,
  ChevronLeft,
  ChevronRight,
  ContentCopy,
  Create,
  Dashboard,
  DarkMode,
  DeleteOutline,
  DescriptionOutlined,
  Download,
  EditOutlined,
  Favorite,
  FavoriteBorder,
  History,
  InfoOutlined,
  LightMode,
  MenuBook,
  Menu,
  Refresh,
  RocketLaunch,
  Settings,
  TrendingUp,
  Search,
  Visibility,
  Clear,
} from "@mui/icons-material";

const DRAWER_WIDTH = 256;
const COLLAPSED_DRAWER_WIDTH = 72;

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type ContentType =
  | "Blog Post"
  | "Essay"
  | "Social Media Post"
  | "Product Description";

type Tone =
  | "Professional"
  | "Friendly"
  | "Persuasive"
  | "Academic"
  | "Creative";

type Length = "Short" | "Medium" | "Long";

type Audience =
  | "Beginners"
  | "Students"
  | "Professionals"
  | "General Readers";

type Page =
  | "Home"
  | "AI Writer"
  | "SEO Studio"
  | "Templates"
  | "History"
  | "Favorites"
  | "Settings"
  | "About";

type DashboardRange = "7days" | "30days" | "all";
type EditAction = "rewrite" | "expand" | "shorten" | "grammar";

interface Folder {
  id: string;
  name: string;
  createdAt: string;
}

interface ContentItem {
  id: string;
  topic: string;
  content: string;
  content_type: ContentType;
  tone: Tone;
  length: Length;
  audience: Audience;
  createdAt: string;
  favorite: boolean;

  // CMS organization
  folderId?: string | null;
  tags?: string[];
}

const navigationGroups: {
  title: string;
  items: {
    label: Page;
    icon: ReactNode;
  }[];
}[] = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Home", icon: <Dashboard /> },
      { label: "AI Writer", icon: <Create /> },
      { label: "SEO Studio", icon: <AutoAwesome /> },
    ],
  },
  {
    title: "LIBRARY",
    items: [
      { label: "Templates", icon: <MenuBook /> },
      { label: "History", icon: <History /> },
      { label: "Favorites", icon: <Favorite /> },
    ],
  },
  {
    title: "PREFERENCES",
    items: [{ label: "Settings", icon: <Settings /> }],
  },
  {
    title: "INFORMATION",
    items: [{ label: "About", icon: <InfoOutlined /> }],
  },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() =>
      readStorage("contentcraft-theme", false)
  );

  const [activePage, setActivePage] = useState<Page>("Home");

  const [topic, setTopic] = useState("");
  const [contentType, setContentType] =
      useState<ContentType>("Blog Post");
  const [tone, setTone] = useState<Tone>("Professional");
  const [length, setLength] = useState<Length>("Medium");
  const [audience, setAudience] =
      useState<Audience>("General Readers");

  const [generatedContent, setGeneratedContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [currentContentId, setCurrentContentId] = useState<string | null>(null);

  // SEO Studio state
  const [seoContent, setSeoContent] = useState("");
  const [seoKeyword, setSeoKeyword] = useState("");
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoResult, setSeoResult] = useState<{
    primary_keyword: string;
    secondary_keywords: string[];
    meta_description: string;
    seo_score: number;
    suggestions: string[];
    optimized_content: string;
  } | null>(null);

  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  const [history, setHistory] = useState<ContentItem[]>(() =>
      readStorage("contentcraft-history", [])
  );
  // Folder and tag management
  const [folders, setFolders] = useState<Folder[]>(() =>
      readStorage("contentcraft-folders", [])
  );

  const [availableTags, setAvailableTags] = useState<string[]>(() =>
      readStorage("contentcraft-tags", [])
  );

// Folder and tag filters
  const [historyFolderFilter, setHistoryFolderFilter] = useState("All");
  const [historyTagFilter, setHistoryTagFilter] = useState("All");

// Folder dialog
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);

// Tag dialog
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [editingTagItemId, setEditingTagItemId] = useState<string | null>(null);

  // Content Library filters
  const [historySearch, setHistorySearch] = useState("");
  const [historyTypeFilter, setHistoryTypeFilter] = useState("All");
  const [historyToneFilter, setHistoryToneFilter] = useState("All");
  const [historySort, setHistorySort] = useState("newest");

  // Content preview
  const [previewItem, setPreviewItem] = useState<ContentItem | null>(null);
  // Content Library multi-selection and bulk-action dialogs
  const [selectedContentIds, setSelectedContentIds] = useState<string[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [bulkTagDialogOpen, setBulkTagDialogOpen] = useState(false);
  const [bulkTagInput, setBulkTagInput] = useState("");
  const [bulkTagMode, setBulkTagMode] = useState<"add" | "remove" | "replace">("add");

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [dashboardRange, setDashboardRange] =
      useState<DashboardRange>("7days");

  const theme = useMemo(
      () =>
          createTheme({
            palette: {
              mode: darkMode ? "dark" : "light",
              primary: {
                main: "#2563EB",
                dark: "#0B1F46",
                light: "#60A5FA",
              },
              secondary: {
                main: "#0B1F46",
              },
              background: {
                default: darkMode ? "#071426" : "#F5F7FC",
                paper: darkMode ? "#10213A" : "#FFFFFF",
              },
            },
            typography: {
              fontFamily: '"DM Sans", "Roboto", sans-serif',
              h4: {fontWeight: 800},
              h5: {fontWeight: 750},
              h6: {fontWeight: 700},
              button: {
                textTransform: "none",
                fontWeight: 700,
              },
            },
            shape: {
              borderRadius: 14,
            },
            components: {
              MuiCard: {
                styleOverrides: {
                  root: {
                    border: darkMode
                        ? "1px solid #243A59"
                        : "1px solid #E0E7F5",
                    boxShadow: darkMode
                        ? "none"
                        : "0 5px 20px rgba(11,31,70,0.04)",
                  },
                },
              },
              MuiButton: {
                styleOverrides: {
                  root: {
                    borderRadius: 10,
                    padding: "10px 18px",
                  },
                },
              },
            },
          }),
      [darkMode]
  );

  useEffect(() => {
    localStorage.setItem("contentcraft-theme", JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("contentcraft-history", JSON.stringify(history));
  }, [history]);
  useEffect(() => {
    localStorage.setItem("contentcraft-folders", JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem("contentcraft-tags", JSON.stringify(availableTags));
  }, [availableTags]);

  const favoriteItems = history.filter((item) => item.favorite);

  const filteredLibraryHistory = useMemo(() => {
    const search = historySearch.trim().toLowerCase();

    const filtered = history.filter((item) => {
      const matchesFolder =
  historyFolderFilter === "All" ||
  (historyFolderFilter === "None"
    ? !item.folderId
    : item.folderId === historyFolderFilter);

const matchesTag =
  historyTagFilter === "All" ||
  (item.tags ?? []).includes(historyTagFilter);
      const matchesSearch =
          !search ||
          item.topic.toLowerCase().includes(search) ||
          item.content.toLowerCase().includes(search);

      const matchesType =
          historyTypeFilter === "All" ||
          item.content_type === historyTypeFilter;

      const matchesTone =
          historyToneFilter === "All" ||
          item.tone === historyToneFilter;

      return (
          matchesSearch &&
          matchesType &&
          matchesTone &&
          matchesFolder &&
          matchesTag
      );
    });

    return [...filtered].sort((a, b) => {
      if (historySort === "oldest") {
        return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
        );
      }

      if (historySort === "alphabetical") {
        return a.topic.localeCompare(b.topic);
      }

      return (
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    });
  }, [
    history,
    historySearch,
    historyTypeFilter,
    historyToneFilter,
    historySort,
    historyFolderFilter,
    historyTagFilter,
  ]);
  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic before generating content.");
      return;
    }

    setLoading(true);
    setError("");
    setGeneratedContent("");
    setCurrentContentId(null);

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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
            data.detail || "Unable to generate content. Please try again."
        );
      }

      if (!data.content) {
        throw new Error("The AI service returned an empty response.");
      }

      setGeneratedContent(data.content);

      const newItem: ContentItem = {
        id: `${Date.now()}`,
        topic: topic.trim(),
        content: data.content,
        content_type: contentType,
        tone,
        length,
        audience,
        createdAt: new Date().toISOString(),
        favorite: false,
      };

      setHistory((previous) => [newItem, ...previous]);
      setCurrentContentId(newItem.id);
      setNotification("Your content has been generated successfully!");
    } catch (err) {
      setError(
          err instanceof Error
              ? err.message
              : "AI service is currently unavailable. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEditContent = async (action: EditAction) => {
    if (!generatedContent.trim()) return;

    setEditLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/edit-content`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({content: generatedContent, action}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
            data.detail || "Unable to edit content. Please try again."
        );
      }

      if (typeof data.content !== "string" || !data.content.trim()) {
        throw new Error("The AI service returned empty edited content.");
      }

      setGeneratedContent(data.content);

      if (currentContentId) {
        setHistory((previous) =>
            previous.map((item) =>
                item.id === currentContentId
                    ? {...item, content: data.content}
                    : item
            )
        );
      }

      const messages: Record<EditAction, string> = {
        rewrite: "Content rewritten successfully!",
        expand: "Content expanded successfully!",
        shorten: "Content shortened successfully!",
        grammar: "Grammar improved successfully!",
      };

      setNotification(messages[action]);
    } catch (err) {
      setError(
          err instanceof Error
              ? err.message
              : "AI editing service is currently unavailable. Please try again."
      );
    } finally {
      setEditLoading(false);
    }
  };

  const handleSeoAnalyze = async () => {
    if (!seoContent.trim()) {
      setError(
          "Please enter your article or content before running SEO analysis."
      );
      return;
    }

    setSeoLoading(true);
    setError("");
    setSeoResult(null);

    try {
      const response = await fetch(`${API_URL}/api/seo-analyze`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          content: seoContent.trim(),
          target_keyword: seoKeyword.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
            data.detail || "Unable to analyze SEO. Please try again."
        );
      }

      const score = Number(data.seo_score);

      if (
          typeof data.primary_keyword !== "string" ||
          !Array.isArray(data.secondary_keywords) ||
          typeof data.meta_description !== "string" ||
          !Number.isFinite(score) ||
          !Array.isArray(data.suggestions) ||
          typeof data.optimized_content !== "string"
      ) {
        throw new Error("The SEO service returned an unexpected response.");
      }

      setSeoResult({
        primary_keyword: data.primary_keyword,
        secondary_keywords: data.secondary_keywords.filter(
            (item: unknown): item is string => typeof item === "string"
        ),
        meta_description: data.meta_description,
        seo_score: Math.max(0, Math.min(100, Math.round(score))),
        suggestions: data.suggestions.filter(
            (item: unknown): item is string => typeof item === "string"
        ),
        optimized_content: data.optimized_content,
      });

      setNotification("SEO analysis completed successfully!");
    } catch (err) {
      setError(
          err instanceof Error
              ? err.message
              : "SEO service is currently unavailable. Please try again."
      );
    } finally {
      setSeoLoading(false);
    }
  };

  const handleCopySeoText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotification(`${label} copied to clipboard!`);
    } catch {
      setError(
          `Unable to copy ${label.toLowerCase()}. Please copy it manually.`
      );
    }
  };

  const handleCopy = async () => {
    if (!generatedContent) return;

    try {
      await navigator.clipboard.writeText(generatedContent);
      setNotification("Content copied to clipboard!");
    } catch {
      setError(
          "Unable to copy content. Please select and copy it manually."
      );
    }
  };

  const handleDownload = () => {
    if (!generatedContent) return;

    const blob = new Blob([generatedContent], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "contentcraft-ai-content.txt";
    link.click();

    URL.revokeObjectURL(url);
    setNotification("Your content has been downloaded!");
  };

  const handleReset = () => {
    setTopic("");
    setGeneratedContent("");
    setCurrentContentId(null);
    setError("");
  };

  const openHistoryItem = (item: ContentItem) => {
    setTopic(item.topic);
    setContentType(item.content_type);
    setTone(item.tone);
    setLength(item.length);
    setAudience(item.audience);
    setGeneratedContent(item.content);
    setCurrentContentId(item.id);
    setPreviewItem(null);
    setActivePage("AI Writer");
  };
  const handleSaveFolder = () => {
    const name = folderName.trim();

    if (!name) {
      setError("Please enter a folder name.");
      return;
    }

    const duplicate = folders.some(
        (folder) =>
            folder.name.toLowerCase() === name.toLowerCase() &&
            folder.id !== editingFolderId
    );

    if (duplicate) {
      setError("A folder with this name already exists.");
      return;
    }

    if (editingFolderId) {
      setFolders((previous) =>
          previous.map((folder) =>
              folder.id === editingFolderId
                  ? {...folder, name}
                  : folder
          )
      );

      setNotification("Folder renamed successfully!");
    } else {
      const newFolder: Folder = {
        id: `folder-${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
      };

      setFolders((previous) => [...previous, newFolder]);
      setNotification("Folder created successfully!");
    }

    setFolderDialogOpen(false);
    setFolderName("");
    setEditingFolderId(null);
    setError("");
  };

  const handleEditFolder = (folder: Folder) => {
    setEditingFolderId(folder.id);
    setFolderName(folder.name);
    setFolderDialogOpen(true);
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolders((previous) =>
        previous.filter((folder) => folder.id !== folderId)
    );

    // Keep the content; only remove its folder assignment.
    setHistory((previous) =>
        previous.map((item) =>
            item.folderId === folderId
                ? {...item, folderId: null}
                : item
        )
    );

    if (historyFolderFilter === folderId) {
      setHistoryFolderFilter("All");
    }

    setNotification("Folder deleted. Your content was preserved.");
  };

  const handleAssignFolder = (itemId: string, folderId: string) => {
    setHistory((previous) =>
        previous.map((item) =>
            item.id === itemId
                ? {...item, folderId: folderId === "None" ? null : folderId}
                : item
        )
    );
  };

  const handleOpenTagDialog = (item: ContentItem) => {
    setEditingTagItemId(item.id);
    setTagInput((item.tags ?? []).join(", "));
    setTagDialogOpen(true);
  };

  const handleSaveTags = () => {
    if (!editingTagItemId) return;

    const tags = Array.from(
        new Set(
            tagInput
                .split(",")
                .map((tag) => tag.trim().replace(/^#/, ""))
                .filter(Boolean)
        )
    );

    setHistory((previous) =>
        previous.map((item) =>
            item.id === editingTagItemId
                ? {...item, tags}
                : item
        )
    );

    setAvailableTags((previous) =>
        Array.from(new Set([...previous, ...tags]))
    );

    setTagDialogOpen(false);
    setTagInput("");
    setEditingTagItemId(null);
    setNotification("Content tags updated successfully!");
  };
  const toggleFavorite = (id: string) => {
    setHistory((previous) =>
        previous.map((item) =>
            item.id === id ? {...item, favorite: !item.favorite} : item
        )
    );

    setPreviewItem((previous) =>
        previous?.id === id
            ? {...previous, favorite: !previous.favorite}
            : previous
    );
  };

  const deleteHistoryItem = (id: string) => {
    setHistory((previous) => previous.filter((item) => item.id !== id));
    setSelectedContentIds((previous) => previous.filter((selectedId) => selectedId !== id));

    if (currentContentId === id) {
      setCurrentContentId(null);
    }

    if (previewItem?.id === id) {
      setPreviewItem(null);
    }

    setNotification("Content removed from history.");
  };
  // Toggle selection of one content item
const handleToggleContentSelection = (id: string) => {
  setSelectedContentIds((previous) =>
    previous.includes(id)
      ? previous.filter((selectedId) => selectedId !== id)
      : [...previous, id]
  );
};

// Select or deselect all currently visible content
const handleToggleSelectAll = () => {
  const visibleIds = filteredLibraryHistory.map((item) => item.id);

  const allSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedContentIds.includes(id));

  if (allSelected) {
    setSelectedContentIds((previous) =>
      previous.filter((id) => !visibleIds.includes(id))
    );
  } else {
    setSelectedContentIds((previous) =>
      Array.from(new Set([...previous, ...visibleIds]))
    );
  }
};

// Clear all selections
const handleClearSelection = () => {
  setSelectedContentIds([]);
};

// Selected items are always resolved from the latest history state.
const getSelectedContent = () =>
  history.filter((item) => selectedContentIds.includes(item.id));

const handleBulkDelete = () => {
  const selectedIds = new Set(selectedContentIds);
  const selectedCount = selectedIds.size;

  if (selectedCount === 0) return;

  setHistory((previous) =>
    previous.filter((item) => !selectedIds.has(item.id))
  );

  if (currentContentId && selectedIds.has(currentContentId)) {
    setCurrentContentId(null);
  }

  setPreviewItem((previous) =>
    previous && selectedIds.has(previous.id) ? null : previous
  );

  setSelectedContentIds([]);
  setBulkDeleteDialogOpen(false);
  setNotification(`${selectedCount} content item${selectedCount === 1 ? "" : "s"} deleted.`);
};

const handleBulkAssignFolder = (folderId: string) => {
  if (selectedContentIds.length === 0) return;

  const selectedIds = new Set(selectedContentIds);
  setHistory((previous) =>
    previous.map((item) =>
      selectedIds.has(item.id)
        ? { ...item, folderId: folderId === "None" ? null : folderId }
        : item
    )
  );

  const folderName = folderId === "None"
    ? "No folder"
    : folders.find((folder) => folder.id === folderId)?.name ?? "the selected folder";
  setNotification(`${selectedIds.size} item${selectedIds.size === 1 ? "" : "s"} moved to ${folderName}.`);
};

const handleOpenBulkTagDialog = () => {
  setBulkTagInput("");
  setBulkTagMode("add");
  setBulkTagDialogOpen(true);
};

const handleBulkSaveTags = () => {
  const requestedTags: string[] = Array.from(
    new Set<string>(
      bulkTagInput
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean)
    )
  );

  if (selectedContentIds.length === 0 || requestedTags.length === 0) return;

  const selectedIds = new Set(selectedContentIds);
  setHistory((previous) =>
    previous.map((item) => {
      if (!selectedIds.has(item.id)) return item;

      const currentTags = item.tags ?? [];
      let nextTags: string[];

      if (bulkTagMode === "replace") {
        nextTags = requestedTags;
      } else if (bulkTagMode === "remove") {
        const removeSet = new Set(requestedTags.map((tag) => tag.toLowerCase()));
        nextTags = currentTags.filter((tag) => !removeSet.has(tag.toLowerCase()));
      } else {
        nextTags = Array.from(new Set([...currentTags, ...requestedTags]));
      }

      return { ...item, tags: nextTags };
    })
  );

  if (bulkTagMode !== "remove") {
    setAvailableTags((previous) =>
      Array.from(new Set([...previous, ...requestedTags]))
    );
  }

  setBulkTagDialogOpen(false);
  setBulkTagInput("");
  setNotification(
    `${bulkTagMode === "add" ? "Added tags to" : bulkTagMode === "remove" ? "Removed tags from" : "Updated tags for"} ${selectedIds.size} item${selectedIds.size === 1 ? "" : "s"}.`
  );
};

const handleExportSelected = (format: "txt" | "md") => {
  const selectedItems = getSelectedContent();
  if (selectedItems.length === 0) return;

  const exportedContent = selectedItems.map((item) => {
    const metadata = [
      `Topic: ${item.topic}`,
      `Content type: ${item.content_type}`,
      `Tone: ${item.tone}`,
      `Length: ${item.length}`,
      `Audience: ${item.audience}`,
      `Created: ${new Date(item.createdAt).toLocaleString()}`,
      `Folder: ${folders.find((folder) => folder.id === item.folderId)?.name ?? "None"}`,
      `Tags: ${(item.tags ?? []).join(", ") || "None"}`,
    ];

    if (format === "md") {
      return `# ${item.topic}\n\n${metadata.map((line) => `- ${line}`).join("\n")}\n\n${item.content}`;
    }

    return `${item.topic}\n${"=".repeat(Math.min(Math.max(item.topic.length, 8), 80))}\n${metadata.join("\n")}\n\n${item.content}`;
  }).join(format === "md" ? "\n\n---\n\n" : "\n\n\n");

  const mimeType = format === "md"
    ? "text/markdown;charset=utf-8"
    : "text/plain;charset=utf-8";
  const blob = new Blob(["\uFEFF", exportedContent], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `contentcraft-selected-${new Date().toISOString().slice(0, 10)}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  setNotification(`${selectedItems.length} item${selectedItems.length === 1 ? "" : "s"} exported as .${format}.`);
};
  const applyTemplate = (template: Template) => {
    setTopic(template.topic);
    setContentType(template.contentType);
    setTone(template.tone);
    setLength(template.length);
    setAudience(template.audience);
    setGeneratedContent("");
    setCurrentContentId(null);
    setActivePage("AI Writer");
    setNotification(`${template.title} template selected.`);
  };

  const drawerContent = (isMobile = false) => {
    const collapsed = isMobile ? false : sidebarCollapsed;

    return (
        <Box
            sx={{
              height: "100%",
              width: collapsed ? COLLAPSED_DRAWER_WIDTH : DRAWER_WIDTH,
              display: "flex",
              flexDirection: "column",
              alignItems: collapsed ? "center" : "stretch",
              bgcolor: "#0B1F46",
              color: "#FFFFFF",
              p: collapsed ? 1 : 2,
              overflowX: "hidden",
              overflowY: "auto",
              transition: "width 220ms ease, padding 220ms ease",
              boxSizing: "border-box",
            }}
        >
          {/* Brand */}
          <Box
              sx={{
                textAlign: "center",
                py: collapsed ? 2 : 2.5,
                mb: 2,
                width: "100%",
                transition: "all 220ms ease",
              }}
          >
            <Box
                component="img"
                src="/nex-ora-mark.png"
                alt="NEX ORA Logo"
                sx={{
                  width: collapsed ? 48 : 92,
                  height: collapsed ? 48 : 92,
                  objectFit: "contain",
                  mb: collapsed ? 0 : 1,
                  transition: "all 220ms ease",
                }}
            />

            {!collapsed && (
                <>
                  <Typography
                      variant="h5"
                      fontWeight={900}
                      sx={{color: "#FFFFFF", letterSpacing: 1}}
                  >
                    NEX{" "}
                    <Box component="span" sx={{color: "#60A5FA"}}>
                      ORA
                    </Box>
                  </Typography>

                  <Typography
                      variant="caption"
                      sx={{color: "#C4D7F5", letterSpacing: 1}}
                  >
                    BUILDING WHAT'S NEXT
                  </Typography>
                </>
            )}
          </Box>

          <Divider sx={{borderColor: "#29446C", mb: 2, width: "100%"}}/>

          {/* Navigation groups */}
          <Stack spacing={2.2} sx={{width: "100%"}}>
            {navigationGroups.map((group) => (
                <Box key={group.title} sx={{width: "100%"}}>
                  {!collapsed && (
                      <Typography
                          variant="caption"
                          sx={{
                            display: "block",
                            px: 1.5,
                            mb: 1,
                            color: "#8FAED8",
                            fontWeight: 800,
                            fontSize: 10,
                            letterSpacing: 1.2,
                          }}
                      >
                        {group.title}
                      </Typography>
                  )}

                  <Stack spacing={0.6}>
                    {group.items.map((item) => {
                      const selected = activePage === item.label;

                      return (
                          <Tooltip
                              key={item.label}
                              title={collapsed ? item.label : ""}
                              placement="right"
                              arrow
                          >
                            <Button
                                fullWidth
                                onClick={() => {
                                  setActivePage(item.label);
                                  setMobileOpen(false);
                                }}
                                startIcon={item.icon}
                                aria-label={item.label}
                                sx={{
                                  minWidth: 0,
                                  minHeight: 44,
                                  justifyContent: collapsed
                                      ? "center"
                                      : "flex-start",
                                  px: collapsed ? 1 : 2,
                                  py: 1.2,
                                  borderRadius: 2,
                                  color: selected ? "#FFFFFF" : "#D5E2F6",
                                  bgcolor: selected ? "#2563EB" : "transparent",
                                  fontSize: 13,
                                  fontWeight: selected ? 800 : 600,
                                  transition: "all 200ms ease",
                                  "& .MuiButton-startIcon": {
                                    margin: collapsed ? 0 : "0 12px 0 0",
                                    "& svg": {
                                      fontSize: 21,
                                    },
                                  },
                                  "&:hover": {
                                    bgcolor: selected ? "#1D4ED8" : "#17365F",
                                  },
                                }}
                            >
                              {!collapsed && item.label}
                            </Button>
                          </Tooltip>
                      );
                    })}
                  </Stack>
                </Box>
            ))}
          </Stack>

          <Box sx={{flexGrow: 1, minHeight: 24}}/>

          {/* Sidebar promotional card */}
          {!collapsed && (
              <>
                <Card
                    sx={{
                      bgcolor: "#102F60",
                      color: "#FFFFFF",
                      border: "1px solid #24549A",
                      backgroundImage:
                          "linear-gradient(145deg, #123A77, #0B1F46)",
                    }}
                >
                  <CardContent sx={{textAlign: "center", p: 2}}>
                    <RocketLaunch sx={{fontSize: 34, color: "#60A5FA"}}/>

                    <Typography fontWeight={800} sx={{mt: 1}}>
                      Create Smarter.
                      <br/>
                      Write Better.
                    </Typography>

                    <Typography variant="caption" sx={{color: "#C4D7F5"}}>
                      Powered by NEX ORA
                    </Typography>
                  </CardContent>
                </Card>

                <Typography
                    variant="caption"
                    textAlign="center"
                    sx={{color: "#AFC5E8", mt: 2}}
                >
                  © 2026 NEX ORA
                </Typography>
              </>
          )}
        </Box>
    );
  };

  // Dashboard analytics
  const filteredHistory = useMemo(() => {
    if (dashboardRange === "all") {
      return history;
    }

    const days = dashboardRange === "7days" ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    return history.filter((item) => {
      const created = new Date(item.createdAt).getTime();
      return Number.isFinite(created) && created >= cutoff;
    });
  }, [history, dashboardRange]);

  const recentItems = filteredHistory.slice(0, 5);

  const lastSevenDays = history.filter((item) => {
    const created = new Date(item.createdAt).getTime();
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;

    return Number.isFinite(created) && created >= cutoff;
  }).length;

  const averageWords = filteredHistory.length
      ? Math.round(
          filteredHistory.reduce(
              (total, item) =>
                  total +
                  item.content.trim().split(/\s+/).filter(Boolean).length,
              0
          ) / filteredHistory.length
      )
      : 0;

  const weeklyActivity = useMemo(() => {
    return Array.from({length: 7}, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));

      const key = [
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      ].join("-");

      const count = history.filter((item) => {
        const created = new Date(item.createdAt);

        if (Number.isNaN(created.getTime())) {
          return false;
        }

        const createdKey = [
          created.getFullYear(),
          created.getMonth(),
          created.getDate(),
        ].join("-");

        return createdKey === key;
      }).length;

      return {
        label: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        count,
      };
    });
  }, [history]);

  const weeklyMaximum = Math.max(
      1,
      ...weeklyActivity.map((day) => day.count)
  );

  const contentTypeStats = useMemo(() => {
    const types: ContentType[] = [
      "Blog Post",
      "Essay",
      "Social Media Post",
      "Product Description",
    ];

    return types.map((type) => {
      const count = filteredHistory.filter(
          (item) => item.content_type === type
      ).length;

      return {
        label: type,
        count,
        percentage: filteredHistory.length
            ? Math.round((count / filteredHistory.length) * 100)
            : 0,
      };
    });
  }, [filteredHistory]);

  const toneStats = useMemo(() => {
    const tones: Tone[] = [
      "Professional",
      "Friendly",
      "Persuasive",
      "Academic",
      "Creative",
    ];

    return tones
        .map((tone) => ({
          label: tone,
          count: filteredHistory.filter(
              (item) => item.tone === tone
          ).length,
        }))
        .sort((a, b) => b.count - a.count);
  }, [filteredHistory]);

  // Home dashboard
  const renderHome = () => (
      <Stack spacing={3}>
        {/* Welcome banner */}
        <Box
            sx={{
              borderRadius: 4,
              p: {xs: 3, md: 4},
              color: "#FFFFFF",
              background:
                  "linear-gradient(115deg, #0B1F46 0%, #123D83 55%, #2563EB 100%)",
              position: "relative",
              overflow: "hidden",
            }}
        >
          <Box sx={{position: "relative", zIndex: 1, maxWidth: 720}}>
            <Chip
                label="YOUR CONTENT WORKSPACE"
                size="small"
                sx={{
                  mb: 2,
                  bgcolor: "rgba(255,255,255,0.14)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                }}
            />

            <Typography
                variant="h4"
                sx={{fontSize: {xs: 26, md: 34}, mb: 1}}
            >
              Welcome to ContentCraft AI
            </Typography>

            <Typography sx={{color: "#D9E8FF", fontSize: 16}}>
              Track your writing performance, explore your activity,
              and create better content with AI.
            </Typography>

            <Button
                variant="contained"
                onClick={() => setActivePage("AI Writer")}
                endIcon={<ArrowForward/>}
                sx={{
                  mt: 3,
                  bgcolor: "#FFFFFF",
                  color: "#0B1F46",
                  "&:hover": {bgcolor: "#EAF2FF"},
                }}
            >
              Start creating
            </Button>
          </Box>

          <AutoAwesome
              sx={{
                position: "absolute",
                right: {xs: -20, md: 45},
                bottom: -38,
                fontSize: {xs: 130, md: 190},
                color: "rgba(255,255,255,0.10)",
              }}
          />
        </Box>

        {/* Dashboard heading and filters */}
        <Stack
            direction={{xs: "column", sm: "row"}}
            justifyContent="space-between"
            alignItems={{xs: "flex-start", sm: "center"}}
            gap={2}
        >
          <Box>
            <Typography variant="h5" fontWeight={800}>
              Dashboard Overview
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Monitor your content creation performance.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            {([
              {label: "7 Days", value: "7days"},
              {label: "30 Days", value: "30days"},
              {label: "All Time", value: "all"},
            ] as const).map((range) => (
                <Button
                    key={range.value}
                    size="small"
                    variant={
                      dashboardRange === range.value
                          ? "contained"
                          : "outlined"
                    }
                    onClick={() => setDashboardRange(range.value)}
                    sx={{minWidth: 75}}
                >
                  {range.label}
                </Button>
            ))}
          </Stack>
        </Stack>

        {/* KPI cards */}
        <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                md: "repeat(4, minmax(0, 1fr))",
              },
              gap: 2,
            }}
        >
          {[
            {
              label: "Total content",
              value: filteredHistory.length,
              icon: <Article/>,
              color: "#2563EB",
              note: "In selected period",
            },
            {
              label: "This week",
              value: lastSevenDays,
              icon: <TrendingUp/>,
              color: "#059669",
              note: "Last 7 days",
            },
            {
              label: "Favorites",
              value: favoriteItems.length,
              icon: <Favorite/>,
              color: "#DB2777",
              note: "Saved content",
            },
            {
              label: "Average words",
              value: averageWords.toLocaleString(),
              icon: <DescriptionOutlined/>,
              color: "#7C3AED",
              note: "Per generated item",
            },
          ].map((stat) => (
              <Card key={stat.label}>
                <CardContent sx={{p: {xs: 2, md: 2.5}}}>
                  <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1}
                  >
                    <Box sx={{minWidth: 0}}>
                      <Typography variant="body2" color="text.secondary">
                        {stat.label}
                      </Typography>

                      <Typography
                          variant="h4"
                          sx={{mt: 0.5, fontWeight: 800}}
                      >
                        {stat.value}
                      </Typography>
                    </Box>

                    <Avatar
                        sx={{
                          bgcolor: `${stat.color}18`,
                          color: stat.color,
                          width: 46,
                          height: 46,
                        }}
                    >
                      {stat.icon}
                    </Avatar>
                  </Stack>

                  <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{display: "block", mt: 1.5}}
                  >
                    {stat.note}
                  </Typography>
                </CardContent>
              </Card>
          ))}
        </Box>

        {/* Weekly activity chart */}
        <Card>
          <CardContent sx={{p: {xs: 2, md: 3}}}>
            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={3}
            >
              <Box>
                <Typography variant="h6">Weekly Activity</Typography>
                <Typography variant="body2" color="text.secondary">
                  Your daily content-generation trends.
                </Typography>
              </Box>

              <Avatar sx={{bgcolor: "action.hover", color: "primary.main"}}>
                <TrendingUp/>
              </Avatar>
            </Stack>

            <Box
                sx={{
                  height: 190,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-around",
                  gap: 1,
                  px: {xs: 0, sm: 2},
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
            >
              {weeklyActivity.map((day) => (
                  <Box
                      key={day.label}
                      sx={{
                        flex: 1,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 1,
                      }}
                  >
                    <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                    >
                      {day.count}
                    </Typography>

                    <Box
                        sx={{
                          width: "min(100%, 42px)",
                          height: `${Math.max(
                              5,
                              (day.count / weeklyMaximum) * 125
                          )}px`,
                          bgcolor: day.count
                              ? "primary.main"
                              : "action.disabledBackground",
                          borderRadius: "7px 7px 2px 2px",
                          transition: "height 300ms ease",
                        }}
                    />

                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{pb: 1}}
                    >
                      {day.label}
                    </Typography>
                  </Box>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* Content distribution and writing tones */}
        <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "1fr 1fr",
              },
              gap: 2.5,
              alignItems: "stretch",
            }}
        >
          <Card>
            <CardContent sx={{p: {xs: 2, md: 3}}}>
              <Typography variant="h6" mb={0.5}>
                Content Distribution
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={3}>
                Breakdown by content type.
              </Typography>

              <Stack spacing={2.5}>
                {contentTypeStats.map((item) => (
                    <Box key={item.label}>
                      <Stack
                          direction="row"
                          justifyContent="space-between"
                          mb={0.8}
                      >
                        <Typography variant="body2" fontWeight={600}>
                          {item.label}
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            fontWeight={700}
                        >
                          {item.count} ({item.percentage}%)
                        </Typography>
                      </Stack>

                      <Box
                          sx={{
                            height: 9,
                            borderRadius: 10,
                            bgcolor: "action.hover",
                            overflow: "hidden",
                          }}
                      >
                        <Box
                            sx={{
                              height: "100%",
                              width: `${item.percentage}%`,
                              bgcolor: "primary.main",
                              borderRadius: 10,
                              transition: "width 300ms ease",
                            }}
                        />
                      </Box>
                    </Box>
                ))}
              </Stack>

              {filteredHistory.length === 0 && (
                  <Typography
                      variant="body2"
                      color="text.secondary"
                      textAlign="center"
                      mt={2}
                  >
                    Generate content to see your distribution.
                  </Typography>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{p: {xs: 2, md: 3}}}>
              <Typography variant="h6" mb={0.5}>
                Writing Tone Analytics
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={3}>
                Your most-used writing styles.
              </Typography>

              <Stack spacing={2}>
                {toneStats.map((item, index) => (
                    <Stack
                        key={item.label}
                        direction="row"
                        alignItems="center"
                        spacing={1.5}
                    >
                      <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            bgcolor:
                                index === 0
                                    ? "primary.main"
                                    : "action.hover",
                            color:
                                index === 0
                                    ? "#FFFFFF"
                                    : "text.secondary",
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                      >
                        {index + 1}
                      </Avatar>

                      <Box sx={{flex: 1}}>
                        <Typography variant="body2" fontWeight={700}>
                          {item.label}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {item.count} generated items
                        </Typography>
                      </Box>

                      <Typography variant="body2" fontWeight={800}>
                        {filteredHistory.length
                            ? `${Math.round(
                                (item.count / filteredHistory.length) * 100
                            )}%`
                            : "0%"}
                      </Typography>
                    </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Box>

        {/* Recent content and quick actions */}
        <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "minmax(0, 1.15fr) minmax(280px, 0.85fr)",
              },
              gap: 2.5,
              alignItems: "start",
            }}
        >
          <Card>
            <CardContent sx={{p: {xs: 2, md: 3}}}>
              <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={2}
                  mb={2}
              >
                <Box>
                  <Typography variant="h6">Recent Content</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pick up where you left off.
                  </Typography>
                </Box>

                <Button
                    size="small"
                    endIcon={<ArrowForward/>}
                    onClick={() => setActivePage("History")}
                >
                  View all
                </Button>
              </Stack>

              {recentItems.length === 0 ? (
                  <Box
                      sx={{
                        py: 5,
                        px: 2,
                        textAlign: "center",
                        bgcolor: "background.default",
                        borderRadius: 3,
                      }}
                  >
                    <ArticleOutlined
                        sx={{fontSize: 42, color: "text.secondary", mb: 1}}
                    />

                    <Typography fontWeight={700}>No content yet</Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{mt: 0.5}}
                    >
                      Your generated content will appear here.
                    </Typography>

                    <Button
                        sx={{mt: 2}}
                        variant="outlined"
                        onClick={() => setActivePage("AI Writer")}
                    >
                      Create your first item
                    </Button>
                  </Box>
              ) : (
                  <Stack divider={<Divider flexItem/>} spacing={0}>
                    {recentItems.map((item) => (
                        <Stack
                            key={item.id}
                            direction="row"
                            alignItems="center"
                            spacing={1.5}
                            sx={{py: 1.7}}
                        >
                          <Avatar
                              variant="rounded"
                              sx={{
                                bgcolor: "action.hover",
                                color: "primary.main",
                                width: 42,
                                height: 42,
                              }}
                          >
                            <ArticleOutlined/>
                          </Avatar>

                          <Box sx={{flex: 1, minWidth: 0}}>
                            <Typography fontWeight={700} noWrap>
                              {item.topic}
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                              {item.content_type} ·{" "}
                              {new Date(item.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>

                          <Tooltip title="Open in AI Writer">
                            <IconButton
                                color="primary"
                                onClick={() => openHistoryItem(item)}
                                aria-label="Open content"
                            >
                              <ArrowForward/>
                            </IconButton>
                          </Tooltip>
                        </Stack>
                    ))}
                  </Stack>
              )}
            </CardContent>
          </Card>

          <Stack spacing={2.5}>
            <Card>
              <CardContent sx={{p: {xs: 2, md: 3}}}>
                <Typography variant="h6" mb={0.5}>
                  Quick Actions
                </Typography>

                <Typography variant="body2" color="text.secondary" mb={2}>
                  Jump straight into your next task.
                </Typography>

                <Stack spacing={1.2}>
                  <Button
                      fullWidth
                      variant="contained"
                      startIcon={<Create/>}
                      onClick={() => setActivePage("AI Writer")}
                  >
                    Create new content
                  </Button>

                  <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<MenuBook/>}
                      onClick={() => setActivePage("Templates")}
                  >
                    Explore templates
                  </Button>

                  <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<History/>}
                      onClick={() => setActivePage("History")}
                  >
                    Browse history
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{p: {xs: 2, md: 3}}}>
                <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    mb={1.5}
                >
                  <Avatar sx={{bgcolor: "primary.main"}}>
                    <RocketLaunch/>
                  </Avatar>

                  <Box>
                    <Typography fontWeight={800}>
                      Your creative workspace
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      Powered by NEX ORA
                    </Typography>
                  </Box>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                  Generate content, save useful results to Favorites,
                  and return to previous work from History.
                </Typography>

                <Button
                    sx={{mt: 2}}
                    size="small"
                    endIcon={<ArrowForward/>}
                    onClick={() => setActivePage("Favorites")}
                >
                  Open favorites
                </Button>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      </Stack>
  );

  // AI Writer
  const renderAIWriter = () => (
      <Stack spacing={3}>
        <Box
            sx={{
              borderRadius: 4,
              p: {xs: 3, md: 4},
              color: "#FFFFFF",
              background:
                  "linear-gradient(115deg, #0B1F46 0%, #123D83 55%, #2563EB 100%)",
              position: "relative",
              overflow: "hidden",
            }}
        >
          <Box sx={{position: "relative", zIndex: 1, maxWidth: 700}}>
            <Chip
                label="AI-POWERED CONTENT CREATION"
                size="small"
                sx={{
                  mb: 2,
                  bgcolor: "rgba(255,255,255,0.14)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                }}
            />

            <Typography
                variant="h4"
                sx={{fontSize: {xs: 26, md: 34}, mb: 1}}
            >
              Turn Your Ideas into Amazing Content
            </Typography>

            <Typography sx={{color: "#D9E8FF", fontSize: 16}}>
              Generate high-quality content with the power of Generative AI.
            </Typography>
          </Box>

          <AutoAwesome
              sx={{
                position: "absolute",
                right: {xs: -15, md: 50},
                bottom: -35,
                fontSize: {xs: 130, md: 190},
                color: "rgba(255,255,255,0.10)",
              }}
          />
        </Box>

        <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "minmax(320px, 0.9fr) minmax(350px, 1.25fr)",
              },
              gap: 2.5,
              alignItems: "stretch",
            }}
        >
          <Card>
            <CardContent sx={{p: {xs: 2, md: 3}}}>
              <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  mb={3}
              >
                <Avatar sx={{bgcolor: "primary.main"}}>
                  <EditOutlined/>
                </Avatar>

                <Box>
                  <Typography variant="h6">Content Settings</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Configure your content preferences
                  </Typography>
                </Box>
              </Stack>

              <Stack spacing={2.3}>
                <TextField
                    label="Topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter your content topic..."
                    required
                    fullWidth
                    multiline
                    minRows={2}
                    inputProps={{maxLength: 2000}}
                    helperText={`${topic.length}/2000`}
                />

                <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 2,
                    }}
                >
                  <FormControl fullWidth size="small">
                    <InputLabel>Content Type</InputLabel>
                    <Select
                        label="Content Type"
                        value={contentType}
                        onChange={(e: SelectChangeEvent) =>
                            setContentType(e.target.value as ContentType)
                        }
                    >
                      <MenuItem value="Blog Post">Blog Post</MenuItem>
                      <MenuItem value="Essay">Essay</MenuItem>
                      <MenuItem value="Social Media Post">
                        Social Media Post
                      </MenuItem>
                      <MenuItem value="Product Description">
                        Product Description
                      </MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small">
                    <InputLabel>Writing Tone</InputLabel>
                    <Select
                        label="Writing Tone"
                        value={tone}
                        onChange={(e: SelectChangeEvent) =>
                            setTone(e.target.value as Tone)
                        }
                    >
                      <MenuItem value="Professional">Professional</MenuItem>
                      <MenuItem value="Friendly">Friendly</MenuItem>
                      <MenuItem value="Persuasive">Persuasive</MenuItem>
                      <MenuItem value="Academic">Academic</MenuItem>
                      <MenuItem value="Creative">Creative</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small">
                    <InputLabel>Content Length</InputLabel>
                    <Select
                        label="Content Length"
                        value={length}
                        onChange={(e: SelectChangeEvent) =>
                            setLength(e.target.value as Length)
                        }
                    >
                      <MenuItem value="Short">Short</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="Long">Long</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small">
                    <InputLabel>Target Audience</InputLabel>
                    <Select
                        label="Target Audience"
                        value={audience}
                        onChange={(e: SelectChangeEvent) =>
                            setAudience(e.target.value as Audience)
                        }
                    >
                      <MenuItem value="Beginners">Beginners</MenuItem>
                      <MenuItem value="Students">Students</MenuItem>
                      <MenuItem value="Professionals">Professionals</MenuItem>
                      <MenuItem value="General Readers">
                        General Readers
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {error && (
                    <Alert severity="error" onClose={() => setError("")}>
                      {error}
                    </Alert>
                )}

                <Stack direction="row" spacing={1.5}>
                  <Button
                      variant="outlined"
                      color="primary"
                      onClick={handleReset}
                      startIcon={<Refresh/>}
                  >
                    Reset
                  </Button>

                  <Button
                      variant="contained"
                      fullWidth
                      onClick={handleGenerate}
                      disabled={loading || !topic.trim()}
                      startIcon={
                        loading ? (
                            <CircularProgress size={18} color="inherit"/>
                        ) : (
                            <AutoAwesome/>
                        )
                      }
                  >
                    {loading ? "Generating..." : "Generate Content"}
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{minHeight: 450}}>
            <CardContent
                sx={{
                  p: {xs: 2, md: 3},
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
            >
              <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  flexWrap="wrap"
                  gap={1}
                  mb={2.5}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar sx={{bgcolor: "primary.main"}}>
                    <ArticleOutlined/>
                  </Avatar>

                  <Box>
                    <Typography variant="h6">Generated Content</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Your AI-generated content appears here
                    </Typography>
                  </Box>
                </Stack>

                {generatedContent && (
                    <Stack direction="row" spacing={1}>
                      <Tooltip title="Copy content">
                        <IconButton color="primary" onClick={handleCopy}>
                          <ContentCopy/>
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Download content">
                        <IconButton color="primary" onClick={handleDownload}>
                          <Download/>
                        </IconButton>
                      </Tooltip>
                    </Stack>
                )}
              </Stack>

              {generatedContent && (
                  <Box sx={{mb: 2.5}}>
                    <Typography fontWeight={700} variant="subtitle2" mb={1.5}>
                      AI Writing Assistant
                    </Typography>

                    <Stack direction="row" flexWrap="wrap" gap={1}>
                      <Button
                          size="small"
                          variant="outlined"
                          startIcon={<EditOutlined/>}
                          disabled={editLoading || loading}
                          onClick={() => handleEditContent("rewrite")}
                      >
                        Rewrite
                      </Button>

                      <Button
                          size="small"
                          variant="outlined"
                          startIcon={<ArticleOutlined/>}
                          disabled={editLoading || loading}
                          onClick={() => handleEditContent("expand")}
                      >
                        Expand
                      </Button>

                      <Button
                          size="small"
                          variant="outlined"
                          startIcon={<DescriptionOutlined/>}
                          disabled={editLoading || loading}
                          onClick={() => handleEditContent("shorten")}
                      >
                        Shorten
                      </Button>

                      <Button
                          size="small"
                          variant="outlined"
                          startIcon={<CheckCircleOutline/>}
                          disabled={editLoading || loading}
                          onClick={() => handleEditContent("grammar")}
                      >
                        Improve Grammar
                      </Button>
                    </Stack>

                    {editLoading && (
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            mt={2}
                        >
                          <CircularProgress size={18}/>
                          <Typography variant="body2" color="text.secondary">
                            AI is editing your content...
                          </Typography>
                        </Stack>
                    )}
                  </Box>
              )}

              {loading ? (
                  <Box
                      sx={{
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 2,
                        minHeight: 300,
                      }}
                  >
                    <CircularProgress size={45}/>

                    <Typography fontWeight={700}>
                      Creating your content...
                    </Typography>

                    <Typography color="text.secondary" variant="body2">
                      Please wait while AI works on your request.
                    </Typography>
                  </Box>
              ) : generatedContent ? (
                  <Box
                      sx={{
                        flexGrow: 1,
                        bgcolor: "background.default",
                        borderRadius: 3,
                        p: {xs: 2, md: 3},
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                  >
                    <Typography
                        variant="body1"
                        sx={{
                          whiteSpace: "pre-wrap",
                          lineHeight: 1.85,
                          overflowWrap: "anywhere",
                        }}
                    >
                      {generatedContent}
                    </Typography>
                  </Box>
              ) : (
                  <Box
                      sx={{
                        flexGrow: 1,
                        minHeight: 300,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        p: 3,
                        bgcolor: "background.default",
                        borderRadius: 3,
                      }}
                  >
                    <AutoAwesome
                        sx={{fontSize: 65, color: "primary.light", mb: 2}}
                    />

                    <Typography variant="h6" mb={1}>
                      Ready to Create Amazing Content?
                    </Typography>

                    <Typography color="text.secondary">
                      Enter a topic and click Generate Content to get started.
                    </Typography>
                  </Box>
              )}
            </CardContent>
          </Card>
        </Box>

        <Card>
          <CardContent>
            <Stack
                direction={{xs: "column", sm: "row"}}
                alignItems={{xs: "flex-start", sm: "center"}}
                justifyContent="space-between"
                gap={2}
            >
              <Box>
                <Typography fontWeight={800}>
                  Your content, powered by AI
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Create, customize and save your writing in one place.
                </Typography>
              </Box>

              <Chip
                  icon={<CheckCircleOutline/>}
                  label="AI Writer Ready"
                  color="success"
                  variant="outlined"
              />
            </Stack>
          </CardContent>
        </Card>
      </Stack>
  );
  // SEO Studio
  const renderSeoStudio = () => (
      <Stack spacing={3}>
        <Box
            sx={{
              borderRadius: 4,
              p: {xs: 3, md: 4},
              color: "#FFFFFF",
              background:
                  "linear-gradient(115deg, #0B1F46 0%, #123D83 55%, #2563EB 100%)",
              position: "relative",
              overflow: "hidden",
            }}
        >
          <Box sx={{position: "relative", zIndex: 1, maxWidth: 720}}>
            <Chip
                label="SEO CONTENT OPTIMIZATION"
                size="small"
                sx={{
                  mb: 2,
                  bgcolor: "rgba(255,255,255,0.14)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                }}
            />

            <Typography
                variant="h4"
                sx={{fontSize: {xs: 26, md: 34}, mb: 1}}
            >
              Make Your Content Search-Ready
            </Typography>

            <Typography sx={{color: "#D9E8FF", fontSize: 16}}>
              Analyze your content, discover relevant keywords, and get practical
              recommendations to improve search visibility.
            </Typography>
          </Box>

          <AutoAwesome
              sx={{
                position: "absolute",
                right: {xs: -15, md: 50},
                bottom: -35,
                fontSize: {xs: 130, md: 190},
                color: "rgba(255,255,255,0.10)",
              }}
          />
        </Box>

        <Card>
          <CardContent sx={{p: {xs: 2, md: 3}}}>
            <Stack direction="row" alignItems="center" spacing={1.5} mb={2.5}>
              <Avatar sx={{bgcolor: "primary.main"}}>
                <ArticleOutlined/>
              </Avatar>

              <Box>
                <Typography variant="h6">Content SEO Analysis</Typography>
                <Typography variant="body2" color="text.secondary">
                  Paste an article or enter content to analyze.
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={2}>
              <TextField
                  label="Target Keyword (Optional)"
                  value={seoKeyword}
                  onChange={(e) => setSeoKeyword(e.target.value)}
                  placeholder="e.g. artificial intelligence tools"
                  fullWidth
                  inputProps={{maxLength: 200}}
                  helperText="Add a keyword you want this content to target."
              />

              <TextField
                  label="Your Content"
                  value={seoContent}
                  onChange={(e) => setSeoContent(e.target.value)}
                  placeholder="Paste your blog post or article here..."
                  multiline
                  minRows={8}
                  fullWidth
                  inputProps={{maxLength: 30000}}
                  helperText={`${seoContent.length.toLocaleString()}/30,000 characters`}
              />

              {error && (
                  <Alert severity="error" onClose={() => setError("")}>
                    {error}
                  </Alert>
              )}

              <Button
                  variant="contained"
                  onClick={handleSeoAnalyze}
                  disabled={seoLoading || !seoContent.trim()}
                  startIcon={
                    seoLoading ? (
                        <CircularProgress size={18} color="inherit"/>
                    ) : (
                        <AutoAwesome/>
                    )
                  }
              >
                {seoLoading ? "Analyzing..." : "Analyze SEO"}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {seoLoading && (
            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <CircularProgress size={24}/>
                  <Box>
                    <Typography fontWeight={700}>
                      Analyzing your content...
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Finding keywords and preparing SEO recommendations.
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
        )}

        {seoResult && (
            <Stack spacing={2.5}>
              <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "minmax(180px, 0.7fr) 1.3fr",
                    },
                    gap: 2.5,
                  }}
              >
                <Card>
                  <CardContent sx={{textAlign: "center", py: 3}}>
                    <Typography variant="subtitle2" color="text.secondary">
                      SEO CONTENT SCORE
                    </Typography>

                    <Typography
                        variant="h2"
                        fontWeight={900}
                        color={
                          seoResult.seo_score >= 80
                              ? "success.main"
                              : seoResult.seo_score >= 60
                                  ? "warning.main"
                                  : "error.main"
                        }
                        sx={{my: 1}}
                    >
                      {seoResult.seo_score}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      Out of 100
                    </Typography>

                    <Box
                        sx={{
                          height: 9,
                          bgcolor: "action.hover",
                          borderRadius: 10,
                          mt: 2,
                          overflow: "hidden",
                        }}
                    >
                      <Box
                          sx={{
                            height: "100%",
                            width: `${seoResult.seo_score}%`,
                            bgcolor:
                                seoResult.seo_score >= 80
                                    ? "success.main"
                                    : seoResult.seo_score >= 60
                                        ? "warning.main"
                                        : "error.main",
                            borderRadius: 10,
                          }}
                      />
                    </Box>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <Typography variant="h6" mb={1}>
                      Keyword Research
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      PRIMARY KEYWORD
                    </Typography>

                    <Box sx={{mt: 0.8, mb: 2}}>
                      <Chip
                          color="primary"
                          label={seoResult.primary_keyword || "Not available"}
                      />
                    </Box>

                    <Typography variant="caption" color="text.secondary">
                      SECONDARY KEYWORDS
                    </Typography>

                    <Stack direction="row" flexWrap="wrap" gap={1} mt={1}>
                      {seoResult.secondary_keywords.map((keyword, index) => (
                          <Chip
                              key={`${keyword}-${index}`}
                              variant="outlined"
                              label={keyword}
                          />
                      ))}

                      {seoResult.secondary_keywords.length === 0 && (
                          <Typography variant="body2" color="text.secondary">
                            No secondary keywords were returned.
                          </Typography>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Box>

              <Card>
                <CardContent>
                  <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      gap={1}
                      mb={1}
                  >
                    <Typography variant="h6">Meta Description</Typography>

                    <Button
                        size="small"
                        startIcon={<ContentCopy/>}
                        onClick={() =>
                            handleCopySeoText(
                                seoResult.meta_description,
                                "Meta description"
                            )
                        }
                    >
                      Copy
                    </Button>
                  </Stack>

                  <Typography sx={{lineHeight: 1.8}}>
                    {seoResult.meta_description}
                  </Typography>

                  <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      mt={1}
                  >
                    {seoResult.meta_description.length} characters
                  </Typography>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <Typography variant="h6" mb={2}>
                    Optimization Suggestions
                  </Typography>

                  {seoResult.suggestions.length > 0 ? (
                      <Stack spacing={1.5}>
                        {seoResult.suggestions.map((suggestion, index) => (
                            <Stack
                                key={index}
                                direction="row"
                                spacing={1.2}
                                alignItems="flex-start"
                            >
                              <CheckCircleOutline color="primary" sx={{mt: 0.2}}/>

                              <Typography variant="body2" sx={{lineHeight: 1.7}}>
                                {suggestion}
                              </Typography>
                            </Stack>
                        ))}
                      </Stack>
                  ) : (
                      <Typography variant="body2" color="text.secondary">
                        No additional suggestions were returned.
                      </Typography>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <Stack
                      direction={{xs: "column", sm: "row"}}
                      alignItems={{xs: "flex-start", sm: "center"}}
                      justifyContent="space-between"
                      gap={1}
                      mb={2}
                  >
                    <Box>
                      <Typography variant="h6">
                        SEO-Optimized Content
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        AI-assisted version using the analysis recommendations.
                      </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<ContentCopy/>}
                        onClick={() =>
                            handleCopySeoText(
                                seoResult.optimized_content,
                                "Optimized content"
                            )
                        }
                    >
                      Copy Content
                    </Button>
                  </Stack>

                  <Box
                      sx={{
                        bgcolor: "background.default",
                        borderRadius: 3,
                        p: {xs: 2, md: 3},
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                  >
                    <Typography
                        sx={{
                          whiteSpace: "pre-wrap",
                          lineHeight: 1.85,
                          overflowWrap: "anywhere",
                        }}
                    >
                      {seoResult.optimized_content}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Stack>
        )}
      </Stack>
  );

  // Templates
  const renderTemplates = () => (
      <TemplateLibrary onUseTemplate={applyTemplate}/>
  );

  // Content Library and Favorites list
   // Content Library and Favorites list
  const renderContentList = (items: ContentItem[]) => (
    <Stack spacing={2}>
      {items.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: "center", py: 6 }}>
            <History sx={{ fontSize: 55, color: "text.secondary", mb: 1 }} />

            <Typography variant="h6">
              {activePage === "Favorites"
                ? "No favorite content yet"
                : "No content found"}
            </Typography>

            <Typography color="text.secondary">
              {activePage === "Favorites"
                ? "Save useful content to your Favorites to find it here."
                : "Your generated content will appear here."}
            </Typography>

            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => setActivePage("AI Writer")}
            >
              Create new content
            </Button>
          </CardContent>
        </Card>
      ) : (
        items.map((item) => {
          const wordCount = item.content
            .trim()
            .split(/\s+/)
            .filter(Boolean).length;

          return (
<Card
  key={item.id}
  sx={{
    border: selectedContentIds.includes(item.id)
      ? "2px solid"
      : undefined,
    borderColor: selectedContentIds.includes(item.id)
      ? "primary.main"
      : undefined,
  }}
>
  <CardContent>
    <Stack spacing={1.5}>
      {activePage === "History" && (
        <Stack direction="row" alignItems="center" spacing={1}>
          <Checkbox
            checked={selectedContentIds.includes(item.id)}
            onChange={() => handleToggleContentSelection(item.id)}
            color="primary"
            inputProps={{
              "aria-label": `Select ${item.topic}`,
            }}
          />
          <Typography variant="body2" color="text.secondary">
            Select content
          </Typography>
        </Stack>
      )}
      <Stack spacing={1.5}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    justifyContent="space-between"
                    gap={2}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="h6"
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {item.topic}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.createdAt).toLocaleString()}
                      </Typography>

                      <Stack direction="row" flexWrap="wrap" gap={1} mt={1}>
                        <Chip size="small" label={item.content_type} />
                        <Chip size="small" label={item.tone} />
                        <Chip size="small" label={item.length} />
                        <Chip
                          size="small"
                          variant="outlined"
                          icon={<DescriptionOutlined />}
                          label={`${wordCount.toLocaleString()} words`}
                        />
                      </Stack>
                    </Box>

                    <Stack
                      direction="row"
                      alignItems="center"
                      flexWrap="wrap"
                    >
                      <Tooltip title="Preview content">
                        <IconButton
                          color="primary"
                          onClick={() => setPreviewItem(item)}
                          aria-label="Preview content"
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Open in AI Writer">
                        <IconButton
                          color="primary"
                          onClick={() => openHistoryItem(item)}
                          aria-label="Open content"
                        >
                          <EditOutlined />
                        </IconButton>
                      </Tooltip>

                      <Tooltip
                        title={
                          item.favorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                      >
                        <IconButton
                          color={item.favorite ? "error" : "default"}
                          onClick={() => toggleFavorite(item.id)}
                          aria-label="Toggle favorite"
                        >
                          {item.favorite ? <Favorite /> : <FavoriteBorder />}
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete content">
                        <IconButton
                          color="error"
                          onClick={() => deleteHistoryItem(item.id)}
                          aria-label="Delete content"
                        >
                          <DeleteOutline />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>

                  {/* Folder and tag management */}
                  {activePage === "History" && (
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          sm: "minmax(180px, 0.8fr) minmax(180px, 1.2fr)",
                        },
                        gap: 2,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "background.default",
                      }}
                    >
                      <FormControl fullWidth size="small">
                        <InputLabel>Folder</InputLabel>
                        <Select
                          label="Folder"
                          value={item.folderId ?? "None"}
                          onChange={(e: SelectChangeEvent) =>
                            handleAssignFolder(item.id, e.target.value)
                          }
                        >
                          <MenuItem value="None">No folder</MenuItem>

                          {folders.map((folder) => (
                            <MenuItem key={folder.id} value={folder.id}>
                              {folder.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <Box>
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          gap={1}
                          flexWrap="wrap"
                        >
                          <Typography variant="body2" fontWeight={700}>
                            Tags
                          </Typography>

                          <Button
                            size="small"
                            onClick={() => handleOpenTagDialog(item)}
                          >
                            Edit tags
                          </Button>
                        </Stack>

                        <Stack direction="row" flexWrap="wrap" gap={0.7} mt={1}>
                          {(item.tags ?? []).length > 0 ? (
                            (item.tags ?? []).map((tag) => (
                              <Chip
                                key={tag}
                                size="small"
                                color="primary"
                                variant="outlined"
                                label={`#${tag}`}
                              />
                            ))
                          ) : (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              No tags assigned
                            </Typography>
                          )}
                        </Stack>
                      </Box>
                    </Box>
                  )}

                  <Divider />

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      lineHeight: 1.7,
                    }}
                  >
                    {item.content}
                  </Typography>

                  <Stack direction="row" justifyContent="flex-end">
                    <Button
                      size="small"
                      endIcon={<ArrowForward />}
                      onClick={() => setPreviewItem(item)}
                    >
                      Read full content
                    </Button>
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
            </Card>
          );
        })
      )}
    </Stack>
  );

  // Content Library page
    // Content Library page
  const renderHistory = () => (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" fontWeight={800}>
          Content Library
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Search, organize, preview, and manage all your generated content.
        </Typography>
      </Box>

      {/* Folder management */}
      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            gap={2}
          >
            <Box>
              <Typography variant="h6">Your Folders</Typography>
              <Typography variant="body2" color="text.secondary">
                Organize your content into collections.
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<MenuBook />}
              onClick={() => {
                setEditingFolderId(null);
                setFolderName("");
                setFolderDialogOpen(true);
              }}
            >
              Create Folder
            </Button>
          </Stack>

          <Stack direction="row" flexWrap="wrap" gap={1} mt={2}>
            {folders.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No folders yet. Create your first folder.
              </Typography>
            ) : (
              folders.map((folder) => (
                <Chip
                  key={folder.id}
                  label={folder.name}
                  color="primary"
                  variant="outlined"
                  onDelete={() => handleDeleteFolder(folder.id)}
                  deleteIcon={
                    <DeleteOutline fontSize="small" />
                  }
                  sx={{ maxWidth: "100%" }}
                  icon={<MenuBook />}
                  onClick={() => {
                    setHistoryFolderFilter(folder.id);
                  }}
                />
              ))
            )}
          </Stack>

          {folders.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={1} mt={1}>
              {folders.map((folder) => (
                <Button
                  key={`edit-${folder.id}`}
                  size="small"
                  startIcon={<EditOutlined />}
                  onClick={() => handleEditFolder(folder)}
                >
                  Rename {folder.name}
                </Button>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Search and filters */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by topic or content..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <Search sx={{ mr: 1, color: "text.secondary" }} />
                ),
                endAdornment: historySearch ? (
                  <IconButton
                    size="small"
                    onClick={() => setHistorySearch("")}
                    aria-label="Clear search"
                  >
                    <Clear />
                  </IconButton>
                ) : undefined,
              }}
            />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <FormControl fullWidth size="small">
                <InputLabel>Content Type</InputLabel>
                <Select
                  label="Content Type"
                  value={historyTypeFilter}
                  onChange={(e: SelectChangeEvent) =>
                    setHistoryTypeFilter(e.target.value)
                  }
                >
                  <MenuItem value="All">All content types</MenuItem>
                  <MenuItem value="Blog Post">Blog Post</MenuItem>
                  <MenuItem value="Essay">Essay</MenuItem>
                  <MenuItem value="Social Media Post">
                    Social Media Post
                  </MenuItem>
                  <MenuItem value="Product Description">
                    Product Description
                  </MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Writing Tone</InputLabel>
                <Select
                  label="Writing Tone"
                  value={historyToneFilter}
                  onChange={(e: SelectChangeEvent) =>
                    setHistoryToneFilter(e.target.value)
                  }
                >
                  <MenuItem value="All">All tones</MenuItem>
                  <MenuItem value="Professional">Professional</MenuItem>
                  <MenuItem value="Friendly">Friendly</MenuItem>
                  <MenuItem value="Persuasive">Persuasive</MenuItem>
                  <MenuItem value="Academic">Academic</MenuItem>
                  <MenuItem value="Creative">Creative</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  label="Sort By"
                  value={historySort}
                  onChange={(e: SelectChangeEvent) =>
                    setHistorySort(e.target.value)
                  }
                >
                  <MenuItem value="newest">Newest first</MenuItem>
                  <MenuItem value="oldest">Oldest first</MenuItem>
                  <MenuItem value="alphabetical">Alphabetical</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Folder</InputLabel>
                <Select
                  label="Folder"
                  value={historyFolderFilter}
                  onChange={(e: SelectChangeEvent) =>
                    setHistoryFolderFilter(e.target.value)
                  }
                >
                  <MenuItem value="All">All folders</MenuItem>
                  <MenuItem value="None">Unassigned content</MenuItem>

                  {folders.map((folder) => (
                    <MenuItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Tag</InputLabel>
                <Select
                  label="Tag"
                  value={historyTagFilter}
                  onChange={(e: SelectChangeEvent) =>
                    setHistoryTagFilter(e.target.value)
                  }
                >
                  <MenuItem value="All">All tags</MenuItem>

                  {availableTags.map((tag) => (
                    <MenuItem key={tag} value={tag}>
                      #{tag}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              gap={1}
            >
              <Typography variant="body2" color="text.secondary">
                Showing {filteredLibraryHistory.length} of {history.length}{" "}
                content items
              </Typography>

              <Button
                size="small"
                startIcon={<Clear />}
                onClick={() => {
                  setHistorySearch("");
                  setHistoryTypeFilter("All");
                  setHistoryToneFilter("All");
                  setHistorySort("newest");
                  setHistoryFolderFilter("All");
                  setHistoryTagFilter("All");
                }}
                disabled={
                  !historySearch &&
                  historyTypeFilter === "All" &&
                  historyToneFilter === "All" &&
                  historySort === "newest" &&
                  historyFolderFilter === "All" &&
                  historyTagFilter === "All"
                }
              >
                Clear filters
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Multi-selection and bulk actions */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
              gap={2}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Checkbox
                  checked={
                    filteredLibraryHistory.length > 0 &&
                    filteredLibraryHistory.every((item) =>
                      selectedContentIds.includes(item.id)
                    )
                  }
                  indeterminate={
                    filteredLibraryHistory.some((item) =>
                      selectedContentIds.includes(item.id)
                    ) &&
                    !filteredLibraryHistory.every((item) =>
                      selectedContentIds.includes(item.id)
                    )
                  }
                  onChange={handleToggleSelectAll}
                  disabled={filteredLibraryHistory.length === 0}
                  color="primary"
                  inputProps={{ "aria-label": "Select all visible content" }}
                />
                <Typography variant="body2" fontWeight={700}>
                  Select all visible content
                </Typography>
              </Stack>

              <Stack direction="row" alignItems="center" spacing={1}>
                <Chip
                  color="primary"
                  variant="outlined"
                  label={`${selectedContentIds.length} selected`}
                />
                <Button
                  size="small"
                  onClick={handleClearSelection}
                  disabled={selectedContentIds.length === 0}
                >
                  Clear selection
                </Button>
              </Stack>
            </Stack>

            {selectedContentIds.length > 0 && (
              <>
                <Divider />
                <Typography variant="subtitle2" fontWeight={700}>
                  Bulk actions
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                      lg: "repeat(4, minmax(0, 1fr))",
                    },
                    gap: 1.5,
                  }}
                >
                  <FormControl size="small" fullWidth>
                    <InputLabel id="bulk-folder-label">Move to folder</InputLabel>
                    <Select
                      labelId="bulk-folder-label"
                      label="Move to folder"
                      value=""
                      displayEmpty
                      onChange={(event: SelectChangeEvent) =>
                        handleBulkAssignFolder(event.target.value)
                      }
                    >
                      <MenuItem value="" disabled>
                        Choose a folder
                      </MenuItem>
                      <MenuItem value="None">No folder</MenuItem>
                      {folders.map((folder) => (
                        <MenuItem key={folder.id} value={folder.id}>
                          {folder.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<MenuBook />}
                    onClick={handleOpenBulkTagDialog}
                  >
                    Manage tags
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={() => handleExportSelected("txt")}
                  >
                    Export .TXT
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={() => handleExportSelected("md")}
                  >
                    Export .MD
                  </Button>
                </Box>

                <Stack direction="row" justifyContent="flex-end">
                  <Button
                    color="error"
                    variant="outlined"
                    startIcon={<DeleteOutline />}
                    onClick={() => setBulkDeleteDialogOpen(true)}
                  >
                    Delete selected ({selectedContentIds.length})
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>

{renderContentList(filteredLibraryHistory)}
    </Stack>
  );

  // Settings
  const renderSettings = () => (
      <Card>
        <CardContent>
          <Typography variant="h5" mb={1}>
            Settings
          </Typography>

          <Typography color="text.secondary" mb={3}>
            Customize your ContentCraft AI experience.
          </Typography>

          <Divider sx={{mb: 2}}/>

          <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
          >
            <Box>
              <Typography fontWeight={700}>Dark Mode</Typography>

              <Typography variant="body2" color="text.secondary">
                Switch between light and dark appearance.
              </Typography>
            </Box>

            <Switch
                checked={darkMode}
                onChange={(e) => setDarkMode(e.target.checked)}
            />
          </Stack>
        </CardContent>
      </Card>
  );

  // About
  const renderAbout = () => (
      <Card>
        <CardContent sx={{p: {xs: 3, md: 5}, textAlign: "center"}}>
          <Box
              component="img"
              src="/nex-ora-mark.png"
              alt="NEX ORA"
              sx={{width: 110, height: 110, objectFit: "contain", mb: 2}}
          />

          <Typography variant="h4" mb={1}>
            ContentCraft AI
          </Typography>

          <Typography color="text.secondary" mb={3}>
            An AI-powered content creation platform built to make writing
            smarter, faster and more accessible.
          </Typography>

          <Chip label="Powered by NEX ORA" color="primary"/>

          <Typography color="text.secondary" sx={{mt: 3}}>
            Built with React, TypeScript, Material UI, Python, FastAPI
            and Google Gemini.
          </Typography>

          <Typography variant="body2" sx={{mt: 4}}>
            © 2026 NEX ORA. All rights reserved.
          </Typography>
        </CardContent>
      </Card>
  );

  return (
      <ThemeProvider theme={theme}>
        <CssBaseline/>

        <Box sx={{display: "flex", minHeight: "100vh"}}>
          {/* Sidebar */}
          <Box
              component="nav"
              sx={{
                width: {
                  md: sidebarCollapsed
                      ? COLLAPSED_DRAWER_WIDTH
                      : DRAWER_WIDTH,
                },
                flexShrink: {md: 0},
                transition: "width 220ms ease",
              }}
          >
            {/* Mobile drawer */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                ModalProps={{keepMounted: true}}
                sx={{
                  display: {xs: "block", md: "none"},
                  "& .MuiDrawer-paper": {
                    width: DRAWER_WIDTH,
                    border: 0,
                  },
                }}
            >
              {drawerContent(true)}
            </Drawer>

            {/* Desktop sidebar */}
            <Drawer
                variant="permanent"
                open
                sx={{
                  display: {xs: "none", md: "block"},
                  "& .MuiDrawer-paper": {
                    width: sidebarCollapsed
                        ? COLLAPSED_DRAWER_WIDTH
                        : DRAWER_WIDTH,
                    boxSizing: "border-box",
                    border: 0,
                    overflowX: "hidden",
                    transition: "width 220ms ease",
                  },
                }}
            >
              {drawerContent(false)}
            </Drawer>
          </Box>

          {/* Main content */}
          <Box
              component="main"
              sx={{
                flexGrow: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
              }}
          >
            <AppBar
                position="sticky"
                color="inherit"
                elevation={0}
                sx={{
                  bgcolor: "background.paper",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
            >
              <Toolbar sx={{gap: 2}}>
                {/* Desktop collapse button */}
                <Tooltip
                    title={
                      sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                    }
                >
                  <IconButton
                      onClick={() =>
                          setSidebarCollapsed((value) => !value)
                      }
                      color="primary"
                      sx={{display: {xs: "none", md: "inline-flex"}}}
                      aria-label={
                        sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                      }
                  >
                    {sidebarCollapsed ? <ChevronRight/> : <ChevronLeft/>}
                  </IconButton>
                </Tooltip>

                {/* Mobile menu button */}
                <IconButton
                    onClick={() => setMobileOpen(true)}
                    sx={{display: {xs: "inline-flex", md: "none"}}}
                    aria-label="Open navigation menu"
                >
                  <Menu/>
                </IconButton>

                <Box sx={{flexGrow: 1}}>
                  <Typography variant="h6">{activePage}</Typography>

                  <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{display: {xs: "none", sm: "block"}}}
                  >
                    ContentCraft AI — Powered by NEX ORA
                  </Typography>
                </Box>

                <Tooltip title={darkMode ? "Light mode" : "Dark mode"}>
                  <IconButton
                      color="primary"
                      onClick={() => setDarkMode((value) => !value)}
                      aria-label="Toggle dark mode"
                  >
                    {darkMode ? <LightMode/> : <DarkMode/>}
                  </IconButton>
                </Tooltip>

                <Avatar
                    sx={{
                      bgcolor: "#0B1F46",
                      width: 36,
                      height: 36,
                      fontSize: 14,
                    }}
                >
                  N
                </Avatar>

                <Typography
                    variant="body2"
                    fontWeight={700}
                    sx={{display: {xs: "none", sm: "block"}}}
                >
                  NEX ORA
                </Typography>
              </Toolbar>
            </AppBar>

            {/* Page content */}
            <Box
                sx={{
                  p: {xs: 2, md: 3},
                  flexGrow: 1,
                  width: "100%",
                  maxWidth: 1700,
                  mx: "auto",
                }}
            >
              {activePage === "Home" && renderHome()}

              {activePage === "AI Writer" && renderAIWriter()}

              {activePage === "SEO Studio" && renderSeoStudio()}

              {activePage === "Templates" && renderTemplates()}

              {activePage === "History" && renderHistory()}

              {activePage === "Favorites" && renderContentList(favoriteItems)}

              {activePage === "Settings" && renderSettings()}

              {activePage === "About" && renderAbout()}
            </Box>

            {/* Footer */}
            <Box
                component="footer"
                sx={{
                  borderTop: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  px: 3,
                  py: 2,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
            >
              <Typography variant="body2" color="text.secondary">
                © 2026{" "}
                <Box
                    component="span"
                    sx={{color: "primary.main", fontWeight: 800}}
                >
                  NEX ORA
                </Box>
                . All rights reserved.
              </Typography>

              <Typography variant="caption" color="text.secondary"/>
            </Box>
          </Box>
        </Box>

        {/* Full content preview dialog */}
        <Dialog
            open={Boolean(previewItem)}
            onClose={() => setPreviewItem(null)}
            fullWidth
            maxWidth="md"
        >
          {previewItem && (
              <>
                <DialogTitle sx={{pr: 7}}>
                  <Typography variant="h6" fontWeight={800}>
                    {previewItem.topic}
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    {new Date(previewItem.createdAt).toLocaleString()}
                  </Typography>

                  <IconButton
                      onClick={() => setPreviewItem(null)}
                      aria-label="Close preview"
                      sx={{position: "absolute", right: 12, top: 12}}
                  >
                    <Clear/>
                  </IconButton>
                </DialogTitle>

                <DialogContent dividers>
                  <Stack
                      direction="row"
                      flexWrap="wrap"
                      gap={1}
                      sx={{mb: 2}}
                  >
                    <Chip size="small" label={previewItem.content_type}/>
                    <Chip size="small" label={previewItem.tone}/>
                    <Chip size="small" label={previewItem.length}/>
                    <Chip
                        size="small"
                        variant="outlined"
                        label={`${previewItem.content.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words`}
                    />
                  </Stack>

                  <Typography
                      sx={{
                        whiteSpace: "pre-wrap",
                        lineHeight: 1.9,
                        overflowWrap: "anywhere",
                      }}
                  >
                    {previewItem.content}
                  </Typography>
                </DialogContent>

                <DialogActions
                    sx={{
                      p: 2,
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                >
                  <Button
                      color={previewItem.favorite ? "error" : "primary"}
                      startIcon={
                        previewItem.favorite ? <Favorite/> : <FavoriteBorder/>
                      }
                      onClick={() => toggleFavorite(previewItem.id)}
                  >
                    {previewItem.favorite
                        ? "Remove Favorite"
                        : "Add to Favorites"}
                  </Button>

                  <Stack direction="row" spacing={1}>
                    <Button onClick={() => setPreviewItem(null)}>
                      Close
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<EditOutlined/>}
                        onClick={() => openHistoryItem(previewItem)}
                    >
                      Open in AI Writer
                    </Button>
                  </Stack>
                </DialogActions>
              </>
          )}
        </Dialog>
        {/* Confirm bulk deletion */}
        <Dialog
          open={bulkDeleteDialogOpen}
          onClose={() => setBulkDeleteDialogOpen(false)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>Delete selected content?</DialogTitle>
          <DialogContent>
            <Typography color="text.secondary">
              This will permanently remove {selectedContentIds.length} selected
              content item{selectedContentIds.length === 1 ? "" : "s"} from your
              Content Library. This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setBulkDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button color="error" variant="contained" onClick={handleBulkDelete}>
              Delete selected
            </Button>
          </DialogActions>
        </Dialog>

        {/* Bulk tag management */}
        <Dialog
          open={bulkTagDialogOpen}
          onClose={() => setBulkTagDialogOpen(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Manage tags for selected content</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Apply a tag change to all {selectedContentIds.length} selected
              content items. Separate multiple tags with commas.
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 2, mt: 1 }}>
              <InputLabel id="bulk-tag-mode-label">Action</InputLabel>
              <Select
                labelId="bulk-tag-mode-label"
                label="Action"
                value={bulkTagMode}
                onChange={(event: SelectChangeEvent) =>
                  setBulkTagMode(event.target.value as "add" | "remove" | "replace")
                }
              >
                <MenuItem value="add">Add tags (keep existing tags)</MenuItem>
                <MenuItem value="remove">Remove these tags</MenuItem>
                <MenuItem value="replace">Replace all existing tags</MenuItem>
              </Select>
            </FormControl>
            <TextField
              autoFocus
              fullWidth
              multiline
              minRows={3}
              label="Tags"
              placeholder="marketing, SEO, blog"
              value={bulkTagInput}
              onChange={(event) => setBulkTagInput(event.target.value)}
              helperText="Enter one or more comma-separated tags. A leading # is optional."
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setBulkTagDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleBulkSaveTags}
              disabled={!bulkTagInput.split(",").some((tag) => tag.trim())}
            >
              Apply to selected
            </Button>
          </DialogActions>
        </Dialog>

        {/* Create and rename folder dialog */}
        <Dialog
          open={folderDialogOpen}
          onClose={() => {
            setFolderDialogOpen(false);
            setFolderName("");
            setEditingFolderId(null);
          }}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>
            {editingFolderId ? "Rename Folder" : "Create New Folder"}
          </DialogTitle>

          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Folder Name"
              placeholder="e.g. Blog Articles"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSaveFolder();
                }
              }}
              sx={{ mt: 1 }}
            />
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => {
                setFolderDialogOpen(false);
                setFolderName("");
                setEditingFolderId(null);
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleSaveFolder}
              disabled={!folderName.trim()}
            >
              {editingFolderId ? "Save Changes" : "Create Folder"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Content tags dialog */}
        <Dialog
          open={tagDialogOpen}
          onClose={() => {
            setTagDialogOpen(false);
            setTagInput("");
            setEditingTagItemId(null);
          }}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Manage Content Tags</DialogTitle>

          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Enter tags separated by commas. For example:
              blog, marketing, SEO
            </Typography>

            <TextField
              autoFocus
              fullWidth
              multiline
              minRows={3}
              label="Content Tags"
              placeholder="blog, marketing, SEO"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
            />

            {availableTags.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Previously used tags
                </Typography>

                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {availableTags.map((tag) => (
                    <Chip
                      key={tag}
                      label={`#${tag}`}
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        const currentTags = tagInput
                          .split(",")
                          .map((value) => value.trim())
                          .filter(Boolean);

                        if (!currentTags.includes(tag)) {
                          setTagInput(
                            [...currentTags, tag].join(", ")
                          );
                        }
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => {
                setTagDialogOpen(false);
                setTagInput("");
                setEditingTagItemId(null);
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleSaveTags}
              disabled={!editingTagItemId}
            >
              Save Tags
            </Button>
          </DialogActions>
        </Dialog>
        <Snackbar
            open={Boolean(notification)}
            autoHideDuration={3500}
            onClose={() => setNotification("")}
            message={notification}
        />
      </ThemeProvider>
  );
}
export default App;