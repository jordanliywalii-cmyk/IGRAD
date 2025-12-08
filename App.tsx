import React, { useState, useEffect } from 'react';
import { User, ContentItem, Folder, PopularClass, BookItem } from './types';
import UniversityPicker from './components/UniversityPicker';
import CourseCard from './components/CourseCard';
import AiTutor from './components/AiTutor';
import ImageEditor from './components/ImageEditor';
import { generateImage, generateVideo } from './services/geminiService';
import { supabase } from './services/supabaseClient';
import { 
  BookOpen, 
  LogOut, 
  X,
  Plus,
  GraduationCap,
  Loader2,
  AlertCircle,
  Folder as FolderIcon,
  ChevronRight,
  UploadCloud,
  Home,
  ArrowLeft,
  Bell,
  Search,
  User as UserIcon,
  PlayCircle,
  MoreHorizontal,
  Camera,
  Edit2,
  Trash2,
  MoreVertical,
  Book,
  AlertTriangle,
  Check,
  Image as ImageIcon,
  Sparkles,
  MessageCircle,
  Film,
  Mail,
  ArrowRight
} from 'lucide-react';

// --- COLOR PALETTE ---
const FOLDER_COLORS = [
  { name: 'Green', value: 'bg-green-100 text-green-800 border-green-200', bgClass: 'bg-green-100' },
  { name: 'Orange', value: 'bg-orange-100 text-orange-800 border-orange-200', bgClass: 'bg-orange-100' },
  { name: 'Blue', value: 'bg-blue-100 text-blue-800 border-blue-200', bgClass: 'bg-blue-100' },
  { name: 'Red', value: 'bg-red-100 text-red-800 border-red-200', bgClass: 'bg-red-100' },
  { name: 'Purple', value: 'bg-purple-100 text-purple-800 border-purple-200', bgClass: 'bg-purple-100' },
  { name: 'Pink', value: 'bg-pink-100 text-pink-800 border-pink-200', bgClass: 'bg-pink-100' },
  { name: 'Teal', value: 'bg-teal-100 text-teal-800 border-teal-200', bgClass: 'bg-teal-100' },
  { name: 'Yellow', value: 'bg-yellow-100 text-yellow-800 border-yellow-200', bgClass: 'bg-yellow-100' },
  { name: 'Gray', value: 'bg-gray-100 text-gray-800 border-gray-200', bgClass: 'bg-gray-100' },
];

// --- API CONFIG ---
const ADMIN_EMAIL = 'admin@igraduate.com';

enum View {
  AUTH,
  DASHBOARD,
  COURSES,
  AI_TOOLS,
  ADMIN_UPLOAD,
  PROFILE
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  type: 'folder' | 'file' | 'popular' | 'book';
  id: string;
}

interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

interface InputField {
  key: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  optional?: boolean;
}

interface InputDialogState {
  isOpen: boolean;
  title: string;
  fields: InputField[];
  submitLabel: string;
  showColorPicker?: boolean;
  defaultColor?: string;
  // onConfirm returns true if successful (close dialog), false if failed (keep open)
  onConfirm: (values: Record<string, string>, color?: string) => Promise<boolean> | boolean;
}

// --- Helper Components Defined Outside ---

const FlagStrip = () => (
  <div className="flex h-1.5 w-full rounded-full overflow-hidden my-2">
    <div className="flex-1 bg-green-700"></div>
    <div className="flex-1 bg-red-600"></div>
    <div className="flex-1 bg-black"></div>
    <div className="flex-1 bg-orange-500"></div>
  </div>
);

// Google Icon Component
const GoogleIcon = () => (
  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

// Built-in Logo Component - Replicating the 'IG' Shield with Cap design
const Logo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 120" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    {/* Cap Diamond Top */}
    <path 
      d="M50 5 L85 22 L50 39 L15 22 Z" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinejoin="round" 
      fill="none" 
    />
    
    {/* Tassel */}
    <path d="M85 22 V35" stroke="currentColor" strokeWidth="2" />
    <circle cx="85" cy="38" r="1.5" fill="currentColor" />

    {/* Shield Body */}
    <path 
      d="M20 35 L20 75 C20 95 50 110 50 110 C50 110 80 95 80 75 L80 35 L50 50 L20 35" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="6" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />

    {/* Letter I (Left Pillar) */}
    <path 
      d="M38 55 V90" 
      stroke="currentColor" 
      strokeWidth="7" 
      strokeLinecap="square" 
    />

    {/* Letter G (Right Curve) */}
    <path 
      d="M68 62 H52 V90 H68 V80" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="7" 
      strokeLinecap="square" 
      strokeLinejoin="round"
    />
  </svg>
);

const NavItem = ({ view, icon: Icon, label, currentView, onClick }: { view: View, icon: React.ElementType, label: string, currentView: View, onClick: (v: View) => void }) => (
  <button 
    onClick={() => onClick(view)}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      currentView === view 
        ? 'bg-green-700 text-white shadow-lg shadow-green-200' 
        : 'text-gray-600 hover:bg-green-50 hover:text-green-800'
    }`}
  >
    <Icon className={`w-5 h-5 ${currentView === view ? 'text-white' : 'text-gray-500'}`} />
    <span className="font-medium">{label}</span>
  </button>
);

const MobileNavItem = ({ view, icon: Icon, label, currentView, onClick }: { view: View, icon: React.ElementType, label: string, currentView: View, onClick: (v: View) => void }) => {
  const active = currentView === view;
  if (view === View.DASHBOARD) {
      return (
           <button onClick={() => onClick(view)} className="flex flex-col items-center justify-center -mt-6">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all border-4 border-gray-50 ${active ? 'bg-orange-500 text-white' : 'bg-green-800 text-white'}`}>
               <Icon className="w-6 h-6" />
            </div>
            <span className={`text-[10px] font-bold mt-1 ${active ? 'text-orange-600' : 'text-gray-400'}`}>Home</span>
          </button>
      )
  }
  return (
      <button onClick={() => onClick(view)} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${active ? 'text-green-700' : 'text-gray-400'}`}>
         <Icon className={`w-6 h-6 mb-1 ${active ? 'stroke-[2.5px]' : ''}`} />
         <span className="text-[10px] font-medium">{label}</span>
      </button>
  );
};

// Helper for error messages to avoid [object Object]
const getErrorMessage = (error: any): string => {
  if (!error) return "Unknown error";
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (error.message) return error.message;
  if (error.error_description) return error.error_description;
  try {
    return JSON.stringify(error);
  } catch (e) {
    return "Error details unavailable";
  }
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.AUTH);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Data State
  const [folders, setFolders] = useState<Folder[]>([]);
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [popularClasses, setPopularClasses] = useState<PopularClass[]>([]);
  const [books, setBooks] = useState<BookItem[]>([]);

  // Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignup, setIsSignup] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  
  // Signup Details
  const [signupName, setSignupName] = useState('');
  const [signupUni, setSignupUni] = useState('');
  const [signupProg, setSignupProg] = useState('');

  // Folder Navigation State
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  // Admin Upload State
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState<'pdf' | 'video' | 'book' | 'link'>('pdf');
  const [uploadUni, setUploadUni] = useState('');
  const [uploadProg, setUploadProg] = useState('');
  const [uploadFolderMode, setUploadFolderMode] = useState<'existing' | 'new'>('existing');
  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // AI Gen State
  const [genImagePrompt, setGenImagePrompt] = useState('');
  const [genImageSize, setGenImageSize] = useState<'1K'|'2K'|'4K'>('1K');
  const [genImageResult, setGenImageResult] = useState<string | null>(null);
  const [isGenImageLoading, setIsGenImageLoading] = useState(false);
  
  const [genVideoPrompt, setGenVideoPrompt] = useState('');
  const [genVideoFile, setGenVideoFile] = useState<File | null>(null);
  const [genVideoResult, setGenVideoResult] = useState<string | null>(null);
  const [isGenVideoLoading, setIsGenVideoLoading] = useState(false);


  // UI State
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ visible: false, x: 0, y: 0, type: 'folder', id: '' });
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({ isOpen: false, title: '', message: '', onConfirm: () => {} });
  const [inputDialog, setInputDialog] = useState<InputDialogState>({ isOpen: false, title: '', fields: [], submitLabel: 'Save', onConfirm: () => true });
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [dialogColor, setDialogColor] = useState<string>('');

  // --- Supabase Init & Fetch ---

  const fetchUserData = async (userId: string): Promise<User | null> => {
    try {
        // Fetch Profile
        const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', userId).single();
        
        if (profileError) {
          return null;
        }

        if (profile) {
            let role = profile.role || 'student';

            // Enforce Admin Role Logic
            if (profile.email === ADMIN_EMAIL) {
                if (role !== 'admin') {
                    await supabase.from('profiles').update({ role: 'admin' }).eq('id', userId);
                    role = 'admin';
                }
            } else if (role === 'admin') {
                await supabase.from('profiles').update({ role: 'student' }).eq('id', userId);
                role = 'student';
            }

            const newUser: User = {
                id: profile.id,
                name: profile.name || 'Scholar',
                email: profile.email || '',
                role: role as 'student' | 'admin',
                university: profile.university || '',
                program: profile.program || '',
                streak: profile.streak || 0,
                profilePicture: profile.profile_picture
            };

            setUser(newUser);
            
            setUploadUni(profile.university || '');
            setUploadProg(profile.program || '');

            // Fetch Data - Map parent_id
            const { data: foldersData } = await supabase.from('folders').select('*').order('name');
            if (foldersData) {
                setFolders(foldersData.map(f => ({
                    id: f.id,
                    name: f.name,
                    university: f.university,
                    program: f.program,
                    color: f.color,
                    parentId: f.parent_id // Map DB column to state
                })));
            }

            const { data: contentData } = await supabase.from('content_items').select('*').order('created_at', { ascending: false });
            if (contentData) {
                const mappedContent: ContentItem[] = contentData.map(c => ({
                    id: c.id,
                    title: c.title,
                    type: c.type,
                    url: c.url,
                    university: c.university,
                    program: c.program,
                    uploadedBy: c.uploaded_by,
                    createdAt: c.created_at,
                    folderId: c.folder_id
                }));
                setContents(mappedContent);
            }

            const { data: classData } = await supabase.from('popular_classes').select('*');
            if (classData) setPopularClasses(classData.map(c => ({...c, textColor: c.text_color})));

            const { data: bookData } = await supabase.from('books').select('*');
            if (bookData) setBooks(bookData);

            return newUser;
        }
    } catch (error) {
        console.error("Error fetching data:", error);
    }
    return null;
  };

  useEffect(() => {
    const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
            const fetchedUser = await fetchUserData(session.user.id);
            if (fetchedUser) {
                setCurrentView(View.DASHBOARD);
            }
        }
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') {
           setUser(null);
           setCurrentView(View.AUTH);
           setEmail('');
           setPassword('');
        } else if (session?.user) {
           if (!user) {
               const fetchedUser = await fetchUserData(session.user.id);
               if (fetchedUser) {
                   setCurrentView(View.DASHBOARD);
               }
           }
        }
    });

    return () => subscription.unsubscribe();
  }, [user]);

  // --- Handlers ---

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        }
      });
      if (error) throw error;
    } catch (error: any) {
      if (error && (error.message?.includes('provider is not enabled') || error.code === 400 || error.error_code === 'validation_failed')) {
        setAuthError("Google Login is not enabled on this server.");
      } else {
        setAuthError(getErrorMessage(error));
      }
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsAuthLoading(true);

    try {
        if (isSignup) {
            if (password !== confirmPassword) {
                setAuthError("Passwords do not match");
                setIsAuthLoading(false);
                return;
            }
            
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name: signupName,
                        university: signupUni,
                        program: signupProg
                    }
                }
            });

            if (error) throw error;
            
            if (data.user && !data.session) {
                setAuthError("Account created! Please check your email to confirm your registration.");
                setIsAuthLoading(false);
                return;
            }

            if (data.user) {
                const targetRole = email === ADMIN_EMAIL ? 'admin' : 'student';

                try {
                    const { error: profileError } = await supabase.from('profiles').insert([{
                        id: data.user.id,
                        name: signupName,
                        email: email,
                        university: signupUni,
                        program: signupProg,
                        role: targetRole
                    }]);
                } catch (ignore) {}

                const fetchedUser = await fetchUserData(data.user.id);
                
                if (fetchedUser) {
                    setCurrentView(View.DASHBOARD);
                } else {
                    setAuthError("Account created, but failed to load profile. Please sign in.");
                    setIsSignup(false);
                }
            }

        } else {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });
            if (error) throw error;
            if (data.user) {
                const fetchedUser = await fetchUserData(data.user.id);
                if (fetchedUser) {
                    setCurrentView(View.DASHBOARD);
                } else {
                     setAuthError("Failed to load user profile. Please try again.");
                }
            }
        }
    } catch (err: any) {
        setAuthError(getErrorMessage(err));
    } finally {
        setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
      await supabase.auth.signOut();
  };

  const handleNavigateUp = () => {
    if (!currentFolderId) return;
    const currentFolder = folders.find(f => f.id === currentFolderId);
    // If current folder has a parent, go to it. Otherwise go to root (null)
    if (currentFolder && currentFolder.parentId) {
        setCurrentFolderId(currentFolder.parentId);
    } else {
        setCurrentFolderId(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!uploadTitle) { alert("Title is missing"); return; }
    if (!uploadUni) { alert("University is missing"); return; }
    if (!uploadProg) { alert("Program is missing"); return; }
    if (!uploadFile) { alert("Please select a file to upload"); return; }

    setIsUploading(true);

    try {
        let targetFolderId = selectedFolderId;
        
        // Default to current navigated folder if 'existing' mode and no specific folder selected
        if (uploadFolderMode === 'existing' && !targetFolderId && currentFolderId) {
            targetFolderId = currentFolderId;
        }

        // Create new folder if needed
        if (uploadFolderMode === 'new') {
            if (!newFolderName) { alert("Please enter a folder name"); setIsUploading(false); return; }
            
            const { data: folderData, error: folderError } = await supabase.from('folders').insert([{
                name: newFolderName,
                university: uploadUni,
                program: uploadProg,
                color: 'bg-green-100 text-green-800 border-green-200',
                user_id: user.id,
                parent_id: currentFolderId || null // Create inside current folder if applicable
            }]).select().single();

            if (folderError) throw folderError;
            if (folderData) {
                 const newFolder: Folder = {
                    id: folderData.id,
                    name: folderData.name,
                    university: folderData.university,
                    program: folderData.program,
                    color: folderData.color,
                    parentId: folderData.parent_id
                 };
                setFolders(prev => [...prev, newFolder]);
                targetFolderId = folderData.id;
            }
        } else if (!targetFolderId) {
            alert("Please select a destination folder");
            setIsUploading(false);
            return;
        }

        // Upload File
        const fileExt = uploadFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage.from('materials').upload(filePath, uploadFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage.from('materials').getPublicUrl(filePath);

        // Insert Content Record
        const { data: contentData, error: contentError } = await supabase.from('content_items').insert([{
            title: uploadTitle,
            type: uploadType,
            url: publicUrl,
            university: uploadUni,
            program: uploadProg,
            uploaded_by: user.name,
            folder_id: targetFolderId,
            user_id: user.id
        }]).select().single();

        if (contentError) throw contentError;

        if (contentData) {
            const newItem: ContentItem = {
                id: contentData.id,
                title: contentData.title,
                type: contentData.type,
                url: contentData.url,
                university: contentData.university,
                program: contentData.program,
                uploadedBy: contentData.uploaded_by,
                createdAt: contentData.created_at,
                folderId: contentData.folder_id
            };
            setContents(prev => [newItem, ...prev]);
        }
        
        // Reset
        setUploadTitle('');
        setUploadFile(null);
        setNewFolderName('');
        setUploadFolderMode('existing');
        setSelectedFolderId('');
        
        alert("Upload Successful!");
        setCurrentView(View.COURSES);
        setCurrentFolderId(targetFolderId);

    } catch (error: any) {
        console.error("Upload error:", error);
        alert(`Upload failed: ${getErrorMessage(error)}`);
    } finally {
        setIsUploading(false);
    }
  };

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && user) {
        const file = e.target.files[0];
        try {
            const fileExt = file.name.split('.').pop();
            const filePath = `${user.id}/profile.${fileExt}`;
            
            // Upsert profile pic
            const { error: uploadError } = await supabase.storage.from('materials').upload(filePath, file, { upsert: true });
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('materials').getPublicUrl(filePath);

            // Update profile table
            const { error: updateError } = await supabase.from('profiles').update({ profile_picture: publicUrl }).eq('id', user.id);
            if (updateError) throw updateError;

            setUser({ ...user, profilePicture: publicUrl });
        } catch (error) {
            console.error("Error uploading profile pic:", error);
            alert(`Failed to upload profile picture: ${getErrorMessage(error)}`);
        }
    }
  };

  // --- AI Gen Handlers ---

  const handleGenerateImage = async () => {
    if(!genImagePrompt) return;
    setIsGenImageLoading(true);
    setGenImageResult(null);
    try {
        const res = await generateImage(genImagePrompt, genImageSize);
        if(res) setGenImageResult(res);
        else alert("Failed to generate image.");
    } catch(e) {
        alert(`Error generating image: ${getErrorMessage(e)}`);
    } finally {
        setIsGenImageLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if(!genVideoFile) { alert("Please upload an image first."); return; }
    setIsGenVideoLoading(true);
    setGenVideoResult(null);
    try {
        const res = await generateVideo(genVideoFile, genVideoPrompt);
        if(res) setGenVideoResult(res);
        else alert("Failed to generate video.");
    } catch(e) {
        alert(`Error generating video: ${getErrorMessage(e)}`);
    } finally {
        setIsGenVideoLoading(false);
    }
  }

  // --- CRUD Handlers (Content) ---

  const handleDeleteContent = (id: string) => {
    setConfirmDialog({
        isOpen: true,
        title: "Delete File",
        message: "Are you sure you want to delete this file? This action cannot be undone.",
        onConfirm: async () => {
            try {
                const { error } = await supabase.from('content_items').delete().eq('id', id);
                if (error) throw error;
                setContents(prev => prev.filter(c => c.id !== id));
                setConfirmDialog(prev => ({ ...prev, isOpen: false }));
            } catch (error) {
                console.error("Delete error:", error);
                alert(`Failed to delete file: ${getErrorMessage(error)}`);
            }
        }
    });
  };

  const handleRenameContent = (id: string, currentTitle: string) => {
    openInputDialog({
      title: "Rename File",
      fields: [{ key: 'name', label: 'File Name', defaultValue: currentTitle }],
      submitLabel: 'Rename',
      onConfirm: async (values) => {
        if (values.name && values.name.trim()) {
           try {
               const { error } = await supabase.from('content_items').update({ title: values.name }).eq('id', id);
               if (error) throw error;
               setContents(prev => prev.map(c => c.id === id ? { ...c, title: values.name } : c));
               return true;
           } catch(error) {
               console.error("Rename error:", error);
               alert(`Failed to rename file: ${getErrorMessage(error)}`);
               return false;
           }
        }
        return false;
      }
    });
  };

  // --- CRUD Handlers (Popular Classes) ---

  const handleAddPopularClass = () => {
    openInputDialog({
      title: "Add New Class",
      fields: [
        { key: 'title', label: 'Class Title', placeholder: 'e.g. Chem 101' },
        { key: 'teacher', label: 'Teacher Name', placeholder: 'e.g. Dr. X' }
      ],
      submitLabel: 'Add Class',
      onConfirm: async (values) => {
        if (!values.title || !user) {
            alert("Please enter a class title.");
            return false;
        }
        try {
            const { data, error } = await supabase.from('popular_classes').insert([{
                title: values.title,
                teacher: values.teacher || 'Unknown',
                videos: 0,
                color: 'bg-green-700',
                text_color: 'text-white',
                icon: '📚',
                user_id: user.id
            }]).select().single();

            if (error) throw error;
            
            if (data) {
                const newClass: PopularClass = { ...data, textColor: data.text_color };
                setPopularClasses(prev => [...prev, newClass]);
            }
            return true;
        } catch (error) {
            console.error("Add class error:", error);
            alert(`Failed to add class: ${getErrorMessage(error)}`);
            return false;
        }
      }
    });
  };

  const handleEditPopularClass = (id: string) => {
    const item = popularClasses.find(c => c.id === id);
    if (!item) return;

    openInputDialog({
      title: "Edit Class",
      fields: [
        { key: 'title', label: 'Class Title', defaultValue: item.title },
        { key: 'teacher', label: 'Teacher Name', defaultValue: item.teacher }
      ],
      submitLabel: 'Save Changes',
      onConfirm: async (values) => {
        if (values.title) {
            try {
                const { error } = await supabase.from('popular_classes').update({
                    title: values.title,
                    teacher: values.teacher
                }).eq('id', id);
                
                if (error) throw error;
                
                setPopularClasses(prev => prev.map(c => c.id === id ? {...c, title: values.title, teacher: values.teacher || c.teacher} : c));
                return true;
            } catch (error) {
                console.error("Edit error:", error);
                return false;
            }
        }
        return false;
      }
    });
    setContextMenu({ ...contextMenu, visible: false });
  };

  const handleDeletePopularClass = (id: string) => {
      setConfirmDialog({
          isOpen: true,
          title: "Delete Class",
          message: "Remove this class shortcut? The actual course files won't be deleted.",
          onConfirm: async () => {
             try {
                 const { error } = await supabase.from('popular_classes').delete().eq('id', id);
                 if (error) throw error;
                 setPopularClasses(prev => prev.filter(c => c.id !== id));
                 setConfirmDialog(prev => ({ ...prev, isOpen: false }));
             } catch (error) {
                 console.error("Delete error:", error);
                 alert(`Failed to delete class: ${getErrorMessage(error)}`);
             }
          }
      });
      setContextMenu({ ...contextMenu, visible: false });
  };

  // --- CRUD Handlers (Books) ---

  const handleAddBook = () => {
    openInputDialog({
      title: "Add New Book",
      fields: [
        { key: 'title', label: 'Book Title', placeholder: 'e.g. Philosophy 101' },
        { key: 'author', label: 'Author', placeholder: 'e.g. Dr. Smith', optional: true }
      ],
      submitLabel: 'Add Book',
      onConfirm: async (values) => {
        if (!values.title || !user) {
            alert("Please enter a book title.");
            return false;
        }
        try {
            const { data, error } = await supabase.from('books').insert([{
                title: values.title,
                author: values.author || "Unknown",
                reads: 0,
                color: 'bg-orange-500',
                icon: '📖',
                user_id: user.id
            }]).select().single();

            if (error) throw error;
            if (data) {
                setBooks(prev => [...prev, data]);
            }
            return true;
        } catch (error) {
            console.error("Add book error:", error);
            alert(`Failed to add book: ${getErrorMessage(error)}`);
            return false;
        }
      }
    });
  };

  const handleEditBook = (id: string) => {
    const item = books.find(b => b.id === id);
    if (!item) return;
    
    openInputDialog({
      title: "Edit Book",
      fields: [
        { key: 'title', label: 'Book Title', defaultValue: item.title },
        { key: 'author', label: 'Author', defaultValue: item.author }
      ],
      submitLabel: 'Save Changes',
      onConfirm: async (values) => {
         if (values.title) {
            try {
                const { error } = await supabase.from('books').update({
                    title: values.title,
                    author: values.author
                }).eq('id', id);
                if (error) throw error;
                setBooks(prev => prev.map(b => b.id === id ? {...b, title: values.title, author: values.author || b.author} : b));
                return true;
            } catch (error) {
                console.error("Edit book error:", error);
                return false;
            }
         }
         return false;
      }
    });
    setContextMenu({ ...contextMenu, visible: false });
  };

  const handleDeleteBook = (id: string) => {
    setConfirmDialog({
        isOpen: true,
        title: "Delete Book",
        message: "Are you sure you want to remove this book from your list?",
        onConfirm: async () => {
            try {
                const { error } = await supabase.from('books').delete().eq('id', id);
                if (error) throw error;
                setBooks(prev => prev.filter(b => b.id !== id));
                setConfirmDialog(prev => ({ ...prev, isOpen: false }));
            } catch (error) {
                console.error("Delete book error:", error);
                alert(`Failed to delete book: ${getErrorMessage(error)}`);
            }
        }
    });
    setContextMenu({ ...contextMenu, visible: false });
  };

  // --- CRUD Handlers (Folders) ---

  const handleAddFolder = () => {
    openInputDialog({
      title: currentFolderId ? "New Sub-folder" : "New Class Folder",
      fields: [{ key: 'name', label: 'Folder Name', placeholder: 'e.g. Year 4 - Sem 1' }],
      submitLabel: 'Create Folder',
      showColorPicker: true,
      defaultColor: FOLDER_COLORS[0].value,
      onConfirm: async (values, color) => {
        if (values.name && user) {
          try {
              const { data, error } = await supabase.from('folders').insert([{
                name: values.name,
                university: user.university,
                program: user.program,
                color: color || 'bg-green-100 text-green-800 border-green-200',
                user_id: user.id,
                parent_id: currentFolderId || null // Pass parentId
              }]).select().single();
              
              if (error) throw error;
              if (data) {
                  const newFolder: Folder = {
                      id: data.id,
                      name: data.name,
                      university: data.university,
                      program: data.program,
                      color: data.color,
                      parentId: data.parent_id // Map from DB
                  };
                  setFolders(prev => [...prev, newFolder]);
              }
              return true;
          } catch(error) {
              console.error("Add folder error:", error);
              alert(`Failed to add folder: ${getErrorMessage(error)}`);
              return false;
          }
        }
        alert("Please enter a folder name.");
        return false;
      }
    });
  };

  const handleEditFolder = (id: string) => {
    const folder = folders.find(f => f.id === id);
    if (!folder) return;

    openInputDialog({
      title: "Edit Folder",
      fields: [{ key: 'name', label: 'Folder Name', defaultValue: folder.name }],
      submitLabel: 'Save Changes',
      showColorPicker: true,
      defaultColor: folder.color,
      onConfirm: async (values, color) => {
        if (values.name) {
          try {
              const { error } = await supabase.from('folders').update({
                  name: values.name,
                  color: color
              }).eq('id', id);
              
              if (error) throw error;
              setFolders(prev => prev.map(f => f.id === id ? { ...f, name: values.name, color: color || f.color } : f));
              return true;
          } catch(error) {
              console.error("Edit folder error:", error);
              return false;
          }
        }
        return false;
      }
    });
    setContextMenu({ ...contextMenu, visible: false });
  };

  const handleDeleteFolder = (id: string) => {
    setConfirmDialog({
        isOpen: true,
        title: "Delete Folder",
        message: "Are you sure you want to delete this folder? All files inside it will also be permanently deleted.",
        onConfirm: async () => {
            try {
                // Delete content items first (or allow cascade delete if DB is set up)
                await supabase.from('content_items').delete().eq('folder_id', id);
                
                const { error } = await supabase.from('folders').delete().eq('id', id);
                if (error) throw error;
                
                setFolders(prev => prev.filter(f => f.id !== id));
                setContents(prev => prev.filter(c => c.folderId !== id)); 
                setConfirmDialog(prev => ({ ...prev, isOpen: false }));
            } catch(error) {
                console.error("Delete folder error:", error);
                alert(`Failed to delete folder: ${getErrorMessage(error)}`);
            }
        }
    });
    setContextMenu({ ...contextMenu, visible: false });
  };

  // --- Input Modal Helpers ---
  
  const openInputDialog = (config: Omit<InputDialogState, 'isOpen'>) => {
    const initialValues: Record<string, string> = {};
    config.fields.forEach(f => {
      initialValues[f.key] = f.defaultValue || '';
    });
    setInputValues(initialValues);
    setDialogColor(config.defaultColor || FOLDER_COLORS[0].value);
    setInputDialog({ ...config, isOpen: true });
  };

  const handleInputChange = (key: string, value: string) => {
    setInputValues(prev => ({ ...prev, [key]: value }));
  };

  const handleInputConfirm = async () => {
    const success = await inputDialog.onConfirm(inputValues, dialogColor);
    if (success) {
        setInputDialog(prev => ({ ...prev, isOpen: false }));
    }
  };

  // --- Context Menu Logic ---

  const handleContextMenu = (e: React.MouseEvent, type: 'folder' | 'file' | 'popular' | 'book', id: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    let x = e.clientX;
    let y = e.clientY;
    
    if (x + 200 > window.innerWidth) {
        x = x - 200;
    }

    setContextMenu({
      visible: true,
      x,
      y,
      type,
      id
    });
  };

  useEffect(() => {
    const handleClick = () => setContextMenu({ ...contextMenu, visible: false });
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [contextMenu]);

  // --- Main Render ---

  if (currentView === View.AUTH) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2rem] shadow-xl w-full max-w-md p-8 relative border-t-8 border-green-700">
           <div className="text-center mb-8">
            <div className="w-24 h-24 mx-auto mb-4 relative">
                <Logo className="w-full h-full drop-shadow-md" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">IGraduate</h1>
            <p className="text-gray-500 font-medium">{isSignup ? "Start your academic journey" : "Welcome Back, Scholar"}</p>
            <FlagStrip />
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            {authError && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm border border-red-100 flex items-center"><AlertCircle className="w-4 h-4 mr-2"/> {authError}</div>}
            
            {/* Google Sign In */}
            <button 
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3 px-4 rounded-xl shadow-sm transition-all flex justify-center items-center"
            >
                <GoogleIcon />
                Continue with Google
            </button>

            <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-semibold">OR</span>
                <div className="flex-grow border-t border-gray-200"></div>
            </div>

            {isSignup && (
                <>
                    <input type="text" placeholder="Full Name" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-green-600 outline-none transition-all" value={signupName} onChange={e=>setSignupName(e.target.value)} required />
                    <UniversityPicker university={signupUni} setUniversity={setSignupUni} program={signupProg} setProgram={setSignupProg} />
                </>
            )}
            <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5"/>
                <input type="email" placeholder="Email" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-green-600 outline-none transition-all" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            <input type="password" placeholder="Password" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-green-600 outline-none transition-all" value={password} onChange={e=>setPassword(e.target.value)} required />
            {isSignup && <input type="password" placeholder="Confirm Password" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-green-600 outline-none transition-all" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required />}
            <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-200 transition-all flex justify-center items-center mt-6 transform active:scale-95">
               {isAuthLoading ? <Loader2 className="animate-spin" /> : (isSignup ? 'Create Account' : 'Sign In')}
            </button>
          </form>
          <div className="mt-6 text-center">
             <button onClick={() => { setIsSignup(!isSignup); setAuthError(null); }} className="text-green-700 text-sm font-semibold hover:underline">
                {isSignup ? "Already have an account? Login" : "Don't have an account? Create one"}
             </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle loading state for session check
  if (!user && currentView !== View.AUTH) {
     return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin w-10 h-10 text-green-700" /></div>;
  }

  // Guard for null user in main app
  if (!user) return null;

  const handleNav = (v: View) => {
    setCurrentView(v);
    setSidebarOpen(false);
    if(v === View.COURSES) setCurrentFolderId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900 selection:bg-orange-200 selection:text-orange-900" onContextMenu={(e) => e.preventDefault()}>
      
      {/* FLOATING CHAT BUTTON */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-24 right-6 md:bottom-10 md:right-10 z-50 bg-green-700 hover:bg-green-800 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center border-2 border-white"
      >
        {isChatOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-7 h-7" />}
      </button>

      {/* FLOATING CHAT WINDOW */}
      {isChatOpen && (
        <div className="fixed bottom-40 right-6 md:bottom-28 md:right-10 w-[calc(100vw-3rem)] md:w-[400px] h-[500px] z-50 animate-in slide-in-from-bottom-5 fade-in duration-200 shadow-2xl rounded-2xl overflow-hidden border border-gray-200 bg-white ring-1 ring-black/5">
            <AiTutor />
        </div>
      )}

      <aside className="fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-8 flex flex-col items-start space-y-4">
          <div className="flex items-center space-x-3 w-full">
            <Logo className="w-10 h-10 drop-shadow-sm" />
            <span className="text-xl font-bold tracking-tight text-green-900">IGraduate</span>
          </div>
          <FlagStrip />
        </div>
        <nav className="px-4 space-y-2 flex-1">
          <NavItem view={View.DASHBOARD} icon={Home} label="Home" currentView={currentView} onClick={handleNav} />
          <NavItem view={View.COURSES} icon={BookOpen} label="Classes" currentView={currentView} onClick={handleNav} />
          <NavItem view={View.AI_TOOLS} icon={Sparkles} label="AI Studio" currentView={currentView} onClick={handleNav} />
          <NavItem view={View.ADMIN_UPLOAD} icon={UploadCloud} label="Upload" currentView={currentView} onClick={handleNav} />
          <NavItem view={View.PROFILE} icon={UserIcon} label="Profile" currentView={currentView} onClick={handleNav} />
        </nav>
        <div className="p-4">
           <div className="bg-green-50 rounded-xl p-4 border border-green-100 flex justify-between items-center">
               <div>
                 <div className="flex items-center mb-1">
                     <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                     <span className="text-xs font-bold text-green-800">System Online</span>
                 </div>
                 <p className="text-[10px] text-green-600">v2.0 Connected</p>
               </div>
               <button onClick={handleSignOut} className="p-2 hover:bg-green-100 rounded-full text-green-800" title="Sign Out">
                   <LogOut className="w-4 h-4" />
               </button>
           </div>
        </div>
      </aside>

      <main className="flex-1 md:ml-72 pb-24 md:pb-8 h-screen overflow-y-auto scrollbar-hide bg-gray-50/50">
        
        {currentView === View.DASHBOARD && (
            <div className="p-6 md:p-10 max-w-5xl mx-auto animate-in fade-in duration-500">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Muli bwanji, {user.name} 👋</h1>
                        <p className="text-gray-500 font-medium">Ready to excel in your studies?</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="p-2.5 rounded-full bg-white border border-gray-100 hover:bg-gray-50 transition-colors relative shadow-sm">
                            <Bell className="w-5 h-5 text-gray-600" />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-orange-500 rounded-full border border-white"></span>
                        </button>
                        <div className="w-10 h-10 rounded-full bg-orange-100 overflow-hidden border-2 border-white shadow-sm cursor-pointer" onClick={() => setCurrentView(View.PROFILE)}>
                             <img src={user.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                    </div>
                </div>

                <div className="relative mb-10 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-green-600 transition-colors" />
                    <input className="w-full bg-white rounded-2xl py-4 pl-12 pr-4 outline-none text-gray-700 placeholder-gray-400 font-medium border border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all shadow-sm" placeholder="Search for courses, books, or topics..." />
                </div>

                {/* POPULAR CLASSES SECTION */}
                <div className="mb-10">
                    <div className="flex justify-between items-end mb-4 px-1">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center"><GraduationCap className="w-5 h-5 mr-2 text-green-700"/> Popular Classes</h2>
                        <div className="flex gap-2">
                             <button onClick={handleAddPopularClass} className="text-green-600 bg-white border border-green-100 p-2 rounded-full hover:bg-green-50 shadow-sm transition-colors cursor-pointer active:scale-95">
                                <Plus className="w-5 h-5" />
                             </button>
                             {popularClasses.length > 0 && <button className="text-green-700 font-bold text-sm flex items-center hover:underline cursor-pointer">See All <ChevronRight className="w-4 h-4 ml-0.5" /></button>}
                        </div>
                    </div>
                    
                    {popularClasses.length === 0 ? (
                        <div 
                          onClick={handleAddPopularClass}
                          className="border-2 border-dashed border-gray-300 rounded-3xl h-40 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-green-400 hover:bg-green-50 transition-all active:bg-gray-100"
                        >
                            <div className="bg-white p-3 rounded-full mb-2 shadow-sm"><Plus className="w-6 h-6 text-green-500" /></div>
                            <span className="font-medium">Add your first class shortcut</span>
                        </div>
                    ) : (
                        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
                            {popularClasses.map(cls => (
                                <div 
                                key={cls.id} 
                                onClick={() => handleEditPopularClass(cls.id)}
                                onContextMenu={(e) => handleContextMenu(e, 'popular', cls.id)}
                                className={`${cls.color} min-w-[160px] md:min-w-[180px] p-5 rounded-3xl relative text-white flex flex-col justify-between h-48 shadow-lg shadow-green-900/10 transform transition-transform hover:scale-105 cursor-pointer active:scale-95 group border border-white/10`}
                                >
                                    <div className="flex justify-between items-start">
                                        <span className="bg-white/20 px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm border border-white/10">Active</span>
                                        {/* Explicit Menu Button */}
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleContextMenu(e, 'popular', cls.id); }}
                                            className="bg-white/20 p-1.5 rounded-full backdrop-blur-sm hover:bg-white/40 transition-colors z-20 cursor-pointer"
                                        >
                                            <MoreHorizontal className="w-4 h-4 text-white" />
                                        </button>
                                    </div>
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl drop-shadow-sm opacity-80">{cls.icon}</div>
                                    <div>
                                        <h3 className="font-bold text-lg leading-tight mb-1">{cls.title}</h3>
                                        <div className="flex items-center gap-2 mt-2">
                                            <div className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-[10px] font-bold border border-white/20">{cls.teacher.charAt(0)}</div>
                                            <span className="text-xs font-medium opacity-90">{cls.teacher}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* BOOKS SECTION */}
                <div>
                    <div className="flex justify-between items-end mb-4 px-1">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center"><Book className="w-5 h-5 mr-2 text-orange-500"/> Recommended Reading</h2>
                        <div className="flex gap-2">
                            <button onClick={handleAddBook} className="text-orange-500 bg-white border border-orange-100 p-2 rounded-full hover:bg-orange-50 shadow-sm transition-colors cursor-pointer active:scale-95">
                                <Plus className="w-5 h-5" />
                             </button>
                            {books.length > 0 && <button className="text-orange-600 font-bold text-sm flex items-center hover:underline cursor-pointer">See All <ChevronRight className="w-4 h-4 ml-0.5" /></button>}
                        </div>
                    </div>

                    {books.length === 0 ? (
                        <div 
                          onClick={handleAddBook}
                          className="border-2 border-dashed border-gray-300 rounded-3xl h-32 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-all active:bg-gray-100"
                        >
                            <div className="bg-white p-2 rounded-full mb-2 shadow-sm"><Book className="w-5 h-5 text-orange-500" /></div>
                            <span className="font-medium">Add your first book</span>
                        </div>
                    ) : (
                        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
                            {books.map(book => (
                                <div 
                                    key={book.id} 
                                    onClick={() => handleEditBook(book.id)}
                                    onContextMenu={(e) => handleContextMenu(e, 'book', book.id)}
                                    className={`${book.color} min-w-[200px] p-5 rounded-3xl relative text-white flex h-40 shadow-lg shadow-orange-900/10 items-center gap-4 cursor-pointer transform transition-transform hover:scale-105 active:scale-95 group border border-white/10`}
                                >
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleContextMenu(e, 'book', book.id); }}
                                        className="absolute top-4 right-4 bg-white/20 p-1.5 rounded-full backdrop-blur-sm hover:bg-white/40 transition-colors z-20 cursor-pointer"
                                    >
                                        <MoreHorizontal className="w-4 h-4 text-white" />
                                    </button>
                                    
                                    <div className="text-6xl mt-2 drop-shadow-md">{book.icon}</div>
                                    <div className="mt-2 flex-1 z-10">
                                        <h3 className="font-bold text-lg leading-tight mb-1">{book.title}</h3>
                                        <p className="text-xs opacity-90 mb-2">{book.author}</p>
                                        <div className="bg-black/20 px-2 py-1 rounded-lg inline-block text-[10px] font-medium border border-white/10">
                                            Available
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )}

        {currentView === View.COURSES && (
            <div className="p-6 md:p-10 max-w-5xl mx-auto min-h-screen">
                <div className="flex items-center space-x-4 mb-8">
                    {currentFolderId && (
                        <button onClick={handleNavigateUp} className="p-2 bg-white rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-600"/>
                        </button>
                    )}
                    <h1 className="text-2xl font-bold text-gray-900">
                        {currentFolderId ? folders.find(f => f.id === currentFolderId)?.name : 'My Classes'}
                    </h1>
                </div>

                <div className="flex space-x-3 mb-6">
                    <button onClick={handleAddFolder} className="flex items-center px-4 py-2 bg-green-700 text-white rounded-xl font-medium shadow-md hover:bg-green-800 transition-all">
                        <Plus className="w-4 h-4 mr-2"/> New Folder
                    </button>
                    <button onClick={() => setCurrentView(View.ADMIN_UPLOAD)} className="flex items-center px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition-all">
                        <UploadCloud className="w-4 h-4 mr-2"/> Upload File
                    </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                    {folders.filter(f => (f.parentId || null) === (currentFolderId || null)).map(folder => (
                        <div 
                            key={folder.id}
                            onClick={() => setCurrentFolderId(folder.id)}
                            onContextMenu={(e) => handleContextMenu(e, 'folder', folder.id)}
                            className={`p-4 rounded-2xl border ${folder.color || 'bg-white border-gray-100'} cursor-pointer hover:shadow-md transition-all flex flex-col aspect-square justify-between relative group`}
                        >
                             <button 
                                onClick={(e) => { e.stopPropagation(); handleContextMenu(e, 'folder', folder.id); }}
                                className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-black/10 transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <MoreHorizontal className="w-4 h-4 text-gray-600" />
                            </button>
                            <FolderIcon className="w-8 h-8 opacity-80" />
                            <span className="font-bold truncate">{folder.name}</span>
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    {contents.filter(c => c.folderId === currentFolderId).map(item => (
                        <CourseCard key={item.id} item={item} onDelete={handleDeleteContent} onEdit={handleRenameContent} />
                    ))}
                    {contents.filter(c => c.folderId === currentFolderId).length === 0 && folders.filter(f => (f.parentId || null) === (currentFolderId || null)).length === 0 && (
                        <div className="text-center py-10 text-gray-400">
                            <p>No items in this folder</p>
                        </div>
                    )}
                </div>
            </div>
        )}

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe pt-2 px-6 md:hidden z-50 flex justify-between items-end h-[80px] pb-4 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
         <MobileNavItem view={View.COURSES} icon={BookOpen} label="Classes" currentView={currentView} onClick={handleNav} />
         <MobileNavItem view={View.AI_TOOLS} icon={Sparkles} label="AI Studio" currentView={currentView} onClick={handleNav} />
         <MobileNavItem view={View.DASHBOARD} icon={Home} label="Home" currentView={currentView} onClick={handleNav} />
         <MobileNavItem view={View.ADMIN_UPLOAD} icon={Plus} label="Upload" currentView={currentView} onClick={handleNav} />
         <MobileNavItem view={View.PROFILE} icon={UserIcon} label="Profile" currentView={currentView} onClick={handleNav} />
      </nav>

      {/* --- DIALOGS & OVERLAYS --- */}

      {/* Input Dialog */}
      {inputDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
               <h3 className="text-xl font-bold mb-4">{inputDialog.title}</h3>
               <div className="space-y-4">
                  {inputDialog.fields.map(field => (
                     <div key={field.key}>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">{field.label}</label>
                        <input 
                          type="text" 
                          placeholder={field.placeholder}
                          value={inputValues[field.key] || ''} 
                          onChange={e => handleInputChange(field.key, e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-green-600 outline-none transition-all"
                        />
                     </div>
                  ))}
                  
                  {/* COLOR PICKER */}
                  {inputDialog.showColorPicker && (
                      <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Folder Color</label>
                          <div className="flex flex-wrap gap-2">
                             {FOLDER_COLORS.map(c => (
                                 <button
                                    key={c.name}
                                    onClick={() => setDialogColor(c.value)}
                                    className={`w-8 h-8 rounded-full border-2 transition-all ${c.bgClass} ${dialogColor === c.value ? 'border-gray-800 scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
                                    title={c.name}
                                 />
                             ))}
                          </div>
                      </div>
                  )}

               </div>
               <div className="flex justify-end gap-2 mt-6">
                  <button onClick={() => setInputDialog(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-gray-500 font-medium hover:bg-gray-50 rounded-lg transition-colors">Cancel</button>
                  <button onClick={handleInputConfirm} className="px-4 py-2 bg-green-700 text-white font-bold rounded-lg hover:bg-green-800 transition-colors shadow-lg shadow-green-200">{inputDialog.submitLabel}</button>
               </div>
           </div>
        </div>
      )}

      {/* Confirm Dialog */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
               <div className="flex items-center mb-2 text-red-600">
                   <AlertTriangle className="w-6 h-6 mr-2" />
                   <h3 className="text-xl font-bold">{confirmDialog.title}</h3>
               </div>
               <p className="text-gray-600 mb-6">{confirmDialog.message}</p>
               <div className="flex justify-end gap-2">
                  <button onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-gray-500 font-medium hover:bg-gray-50 rounded-lg transition-colors">Cancel</button>
                  <button onClick={confirmDialog.onConfirm} className="px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-200">Confirm</button>
               </div>
           </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu.visible && (
        <div 
          className="fixed z-50 bg-white rounded-xl shadow-xl border border-gray-100 py-1 min-w-[160px] animate-in fade-in zoom-in-95 duration-100"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
            <button 
                onClick={() => {
                   if (contextMenu.type === 'folder') handleEditFolder(contextMenu.id);
                   if (contextMenu.type === 'popular') handleEditPopularClass(contextMenu.id);
                   if (contextMenu.type === 'book') handleEditBook(contextMenu.id);
                   if (contextMenu.type === 'file') handleRenameContent(contextMenu.id, contents.find(c => c.id === contextMenu.id)?.title || '');
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center text-sm font-medium text-gray-700"
            >
                <Edit2 className="w-4 h-4 mr-2" /> Edit
            </button>
            <button 
                onClick={() => {
                   if (contextMenu.type === 'folder') handleDeleteFolder(contextMenu.id);
                   if (contextMenu.type === 'popular') handleDeletePopularClass(contextMenu.id);
                   if (contextMenu.type === 'book') handleDeleteBook(contextMenu.id);
                   if (contextMenu.type === 'file') handleDeleteContent(contextMenu.id);
                }}
                className="w-full text-left px-4 py-2 hover:bg-red-50 flex items-center text-sm font-medium text-red-600"
            >
                <Trash2 className="w-4 h-4 mr-2" /> Delete
            </button>
        </div>
      )}

    </div>
  );
}