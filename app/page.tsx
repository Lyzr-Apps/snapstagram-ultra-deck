'use client'

import { useState, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  FaHome,
  FaSearch,
  FaCamera,
  FaComment,
  FaHeart,
  FaRegHeart,
  FaPaperPlane,
  FaUser,
  FaPlus,
  FaArrowLeft,
  FaTimes,
  FaImage,
  FaEllipsisH,
  FaBookmark,
  FaRegBookmark,
  FaSpinner,
  FaCopy,
  FaCheck
} from 'react-icons/fa'

// TypeScript interfaces based on actual agent response
interface ContentSuggestions {
  captions: string[]
  hashtags: string[]
  filters: string[]
  additional_tips: string
}

interface Post {
  id: string
  username: string
  userAvatar: string
  image: string
  caption: string
  likes: number
  comments: number
  timestamp: string
  liked: boolean
  saved: boolean
}

interface Story {
  id: string
  username: string
  avatar: string
  viewed: boolean
  gradient: string
}

interface Message {
  id: string
  username: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread: boolean
}

export default function Home() {
  // Navigation state
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'camera' | 'messages' | 'profile'>('home')

  // Camera/Content creation state
  const [showCamera, setShowCamera] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [showContentCreation, setShowContentCreation] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('Normal')
  const [photoContext, setPhotoContext] = useState('')
  const [selectedCaption, setSelectedCaption] = useState('')
  const [postDestination, setPostDestination] = useState<'feed' | 'story' | 'dm'>('feed')

  // AI suggestions state
  const [suggestions, setSuggestions] = useState<ContentSuggestions | null>(null)
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [copiedItem, setCopiedItem] = useState<string | null>(null)

  // Feed state
  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      username: 'alex_wanderlust',
      userAvatar: '/api/placeholder/40/40',
      image: '/api/placeholder/400/400',
      caption: 'Chasing the sun with my favorite people ✨',
      likes: 1234,
      comments: 89,
      timestamp: '2h ago',
      liked: false,
      saved: false
    },
    {
      id: '2',
      username: 'sarah_creates',
      userAvatar: '/api/placeholder/40/40',
      image: '/api/placeholder/400/400',
      caption: 'New art piece finished! What do you think? #digitalart #creativity',
      likes: 2341,
      comments: 156,
      timestamp: '5h ago',
      liked: true,
      saved: false
    },
    {
      id: '3',
      username: 'mike_fitness',
      userAvatar: '/api/placeholder/40/40',
      image: '/api/placeholder/400/400',
      caption: 'Morning workout complete! Consistency is key 💪 #fitness #motivation',
      likes: 892,
      comments: 43,
      timestamp: '8h ago',
      liked: false,
      saved: true
    }
  ])

  const [stories] = useState<Story[]>([
    { id: '1', username: 'Your Story', avatar: '/api/placeholder/60/60', viewed: false, gradient: 'from-purple-500 to-pink-500' },
    { id: '2', username: 'alex_wanderlust', avatar: '/api/placeholder/60/60', viewed: false, gradient: 'from-yellow-400 to-orange-500' },
    { id: '3', username: 'sarah_creates', avatar: '/api/placeholder/60/60', viewed: false, gradient: 'from-green-400 to-blue-500' },
    { id: '4', username: 'mike_fitness', avatar: '/api/placeholder/60/60', viewed: true, gradient: 'from-pink-400 to-red-500' },
    { id: '5', username: 'emma_food', avatar: '/api/placeholder/60/60', viewed: false, gradient: 'from-blue-400 to-purple-500' }
  ])

  const [messages] = useState<Message[]>([
    { id: '1', username: 'alex_wanderlust', avatar: '/api/placeholder/40/40', lastMessage: 'That photo is amazing!', timestamp: '5m', unread: true },
    { id: '2', username: 'sarah_creates', avatar: '/api/placeholder/40/40', lastMessage: 'Thanks for the feedback', timestamp: '1h', unread: false },
    { id: '3', username: 'mike_fitness', avatar: '/api/placeholder/40/40', lastMessage: 'See you at the gym!', timestamp: '3h', unread: true }
  ])

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Filter options
  const filters = ['Normal', 'Clarendon', 'Ludwig', 'Valencia', 'Gingham', 'Juno', 'Lark']

  // Get AI suggestions from Content Creation Assistant
  const getSuggestions = async () => {
    if (!photoContext.trim()) {
      return
    }

    setLoadingSuggestions(true)
    try {
      const result = await callAIAgent(
        photoContext,
        '69882f1fb662c978044a154a'
      )

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as ContentSuggestions
        setSuggestions(data)
      }
    } catch (error) {
      console.error('Error getting suggestions:', error)
    } finally {
      setLoadingSuggestions(false)
    }
  }

  // Copy to clipboard helper
  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedItem(id)
      setTimeout(() => setCopiedItem(null), 2000)
    })
  }

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setCapturedImage(reader.result as string)
        setShowCamera(false)
        setShowContentCreation(true)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle post creation
  const handlePost = () => {
    if (!capturedImage || !selectedCaption) return

    const newPost: Post = {
      id: Date.now().toString(),
      username: 'you',
      userAvatar: '/api/placeholder/40/40',
      image: capturedImage,
      caption: selectedCaption,
      likes: 0,
      comments: 0,
      timestamp: 'Just now',
      liked: false,
      saved: false
    }

    if (postDestination === 'feed') {
      setPosts([newPost, ...posts])
    }

    // Reset state
    setShowContentCreation(false)
    setCapturedImage(null)
    setPhotoContext('')
    setSelectedCaption('')
    setSuggestions(null)
    setActiveTab('home')
  }

  // Toggle post like
  const toggleLike = (postId: string) => {
    setPosts(posts.map(post =>
      post.id === postId
        ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 }
        : post
    ))
  }

  // Toggle post save
  const toggleSave = (postId: string) => {
    setPosts(posts.map(post =>
      post.id === postId
        ? { ...post, saved: !post.saved }
        : post
    ))
  }

  // Render Home Feed
  const renderHome = () => (
    <div className="pb-20">
      {/* Stories Bar */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide">
          {stories.map((story) => (
            <div key={story.id} className="flex flex-col items-center gap-1 min-w-[70px]">
              <div className={`bg-gradient-to-tr ${story.gradient} p-0.5 rounded-full ${story.viewed ? 'opacity-50' : ''}`}>
                <div className="bg-white p-0.5 rounded-full">
                  <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {story.username === 'Your Story' ? (
                      <FaPlus className="text-blue-500 text-xl" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400" />
                    )}
                  </div>
                </div>
              </div>
              <span className="text-xs text-gray-700 truncate w-full text-center">
                {story.username}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Feed Posts */}
      <div className="bg-gray-50">
        {posts.map((post) => (
          <Card key={post.id} className="mb-2 rounded-none border-x-0 border-t-0">
            <CardContent className="p-0">
              {/* Post Header */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400" />
                  <span className="font-semibold text-sm">{post.username}</span>
                </div>
                <FaEllipsisH className="text-gray-600 cursor-pointer" />
              </div>

              {/* Post Image */}
              <div className="w-full aspect-square bg-gray-200 relative">
                <img
                  src={post.image}
                  alt="Post"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = ''
                    e.currentTarget.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  }}
                />
              </div>

              {/* Post Actions */}
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-4">
                    <button onClick={() => toggleLike(post.id)}>
                      {post.liked ? (
                        <FaHeart className="text-red-500 text-2xl cursor-pointer" />
                      ) : (
                        <FaRegHeart className="text-gray-800 text-2xl cursor-pointer hover:text-gray-600" />
                      )}
                    </button>
                    <FaComment className="text-gray-800 text-2xl cursor-pointer hover:text-gray-600" />
                    <FaPaperPlane className="text-gray-800 text-2xl cursor-pointer hover:text-gray-600" />
                  </div>
                  <button onClick={() => toggleSave(post.id)}>
                    {post.saved ? (
                      <FaBookmark className="text-gray-800 text-2xl cursor-pointer" />
                    ) : (
                      <FaRegBookmark className="text-gray-800 text-2xl cursor-pointer hover:text-gray-600" />
                    )}
                  </button>
                </div>

                {/* Likes Count */}
                <div className="font-semibold text-sm mb-2">
                  {post.likes.toLocaleString()} likes
                </div>

                {/* Caption */}
                <div className="text-sm mb-1">
                  <span className="font-semibold mr-2">{post.username}</span>
                  <span>{post.caption}</span>
                </div>

                {/* Comments Link */}
                {post.comments > 0 && (
                  <div className="text-sm text-gray-500 mb-1 cursor-pointer">
                    View all {post.comments} comments
                  </div>
                )}

                {/* Timestamp */}
                <div className="text-xs text-gray-400 uppercase">
                  {post.timestamp}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  // Render Search
  const renderSearch = () => (
    <div className="pb-20 bg-white min-h-screen">
      <div className="p-4 border-b sticky top-0 bg-white z-10">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search"
            className="pl-10 bg-gray-100 border-0"
          />
        </div>
      </div>

      {/* Grid of explore posts */}
      <div className="grid grid-cols-3 gap-0.5">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="aspect-square bg-gradient-to-br from-purple-400 to-pink-400 cursor-pointer"
          />
        ))}
      </div>
    </div>
  )

  // Render Messages
  const renderMessages = () => (
    <div className="pb-20 bg-white min-h-screen">
      <div className="p-4 border-b sticky top-0 bg-white z-10">
        <h2 className="text-xl font-bold">Direct Messages</h2>
      </div>

      <div>
        {messages.map((message) => (
          <div
            key={message.id}
            className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-b"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className={`font-semibold text-sm ${message.unread ? 'text-black' : 'text-gray-600'}`}>
                  {message.username}
                </span>
                <span className="text-xs text-gray-400">{message.timestamp}</span>
              </div>
              <p className={`text-sm truncate ${message.unread ? 'text-black font-medium' : 'text-gray-500'}`}>
                {message.lastMessage}
              </p>
            </div>
            {message.unread && (
              <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  )

  // Render Profile
  const renderProfile = () => (
    <div className="pb-20 bg-white min-h-screen">
      <div className="p-4">
        {/* Profile Header */}
        <div className="flex items-center gap-6 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-400 to-pink-400" />
          <div className="flex-1">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="font-bold text-lg">42</div>
                <div className="text-gray-600 text-sm">Posts</div>
              </div>
              <div>
                <div className="font-bold text-lg">1.2K</div>
                <div className="text-gray-600 text-sm">Followers</div>
              </div>
              <div>
                <div className="font-bold text-lg">856</div>
                <div className="text-gray-600 text-sm">Following</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mb-4">
          <h2 className="font-bold mb-1">Your Name</h2>
          <p className="text-sm text-gray-600">
            Creating amazing content with AI assistance
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <Button variant="outline" className="w-full">Edit Profile</Button>
          <Button variant="outline" className="w-full">Share Profile</Button>
        </div>
      </div>

      {/* Posts Grid */}
      <div className="border-t">
        <div className="grid grid-cols-3 gap-0.5">
          {posts.map((post) => (
            <div
              key={post.id}
              className="aspect-square bg-gray-200 cursor-pointer relative overflow-hidden"
            >
              <img
                src={post.image}
                alt="Post"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = ''
                  e.currentTarget.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  // Render Camera Screen
  const renderCamera = () => (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Camera Header */}
      <div className="flex items-center justify-between p-4 text-white">
        <button onClick={() => setShowCamera(false)}>
          <FaTimes className="text-2xl" />
        </button>
        <span className="font-semibold">Camera</span>
        <div className="w-6" />
      </div>

      {/* Camera Preview Area */}
      <div className="flex-1 bg-gray-900 relative flex items-center justify-center">
        <div className="text-white text-center">
          <FaCamera className="text-6xl mx-auto mb-4 opacity-50" />
          <p className="text-gray-400">Camera preview area</p>
        </div>

        {/* Filter Preview */}
        <div className="absolute bottom-4 left-0 right-0 px-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedFilter === filter
                    ? 'bg-white text-black'
                    : 'bg-gray-800 text-white'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Camera Controls */}
      <div className="bg-black p-6 flex items-center justify-around">
        <button className="text-white">
          <FaImage className="text-2xl" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-16 h-16 rounded-full bg-white border-4 border-gray-300"
        />
        <button className="text-white">
          <div className="w-8 h-8 rounded-full border-2 border-white" />
        </button>
      </div>
    </div>
  )

  // Render Content Creation Screen
  const renderContentCreation = () => (
    <div className="fixed inset-0 bg-white z-50 flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b z-10">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => {
            setShowContentCreation(false)
            setCapturedImage(null)
            setSuggestions(null)
            setPhotoContext('')
            setSelectedCaption('')
          }}>
            <FaArrowLeft className="text-xl" />
          </button>
          <span className="font-semibold text-lg">New Post</span>
          <Button
            onClick={handlePost}
            disabled={!selectedCaption}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            Share
          </Button>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Image Preview */}
        {capturedImage && (
          <div className="w-full aspect-square bg-gray-200 rounded-lg overflow-hidden">
            <img src={capturedImage} alt="Preview" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Post Destination */}
        <div>
          <label className="block text-sm font-medium mb-2">Post to:</label>
          <div className="flex gap-2">
            {(['feed', 'story', 'dm'] as const).map((dest) => (
              <button
                key={dest}
                onClick={() => setPostDestination(dest)}
                className={`px-4 py-2 rounded-lg capitalize ${
                  postDestination === dest
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {dest}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Context Input */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Describe your photo:
          </label>
          <Textarea
            value={photoContext}
            onChange={(e) => setPhotoContext(e.target.value)}
            placeholder="E.g., Beautiful sunset at the beach with friends, amazing orange and pink colors in the sky..."
            className="min-h-[100px]"
          />
        </div>

        {/* Get Suggestions Button */}
        <Button
          onClick={getSuggestions}
          disabled={!photoContext.trim() || loadingSuggestions}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
        >
          {loadingSuggestions ? (
            <>
              <FaSpinner className="animate-spin mr-2" />
              Getting AI Suggestions...
            </>
          ) : (
            'Get Suggestions'
          )}
        </Button>

        {/* AI Suggestions Display */}
        {suggestions && (
          <div className="space-y-4 border-t pt-4">
            <h3 className="font-bold text-lg">AI Suggestions</h3>

            {/* Captions */}
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                Captions
                <span className="text-xs text-gray-500">({suggestions.captions.length})</span>
              </h4>
              <div className="space-y-2">
                {suggestions.captions.map((caption, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedCaption(caption)}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedCaption === caption
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm flex-1">{caption}</p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          copyText(caption, `caption-${index}`)
                        }}
                        className="text-gray-500 hover:text-gray-700 flex-shrink-0"
                      >
                        {copiedItem === `caption-${index}` ? (
                          <FaCheck className="text-green-500" />
                        ) : (
                          <FaCopy />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hashtags */}
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                Hashtags
                <span className="text-xs text-gray-500">({suggestions.hashtags.length})</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {suggestions.hashtags.map((hashtag, index) => (
                  <button
                    key={index}
                    onClick={() => copyText(hashtag, `hashtag-${index}`)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm hover:bg-blue-200 transition-colors flex items-center gap-1"
                  >
                    {hashtag}
                    {copiedItem === `hashtag-${index}` ? (
                      <FaCheck className="text-green-500" />
                    ) : (
                      <FaCopy className="text-xs" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div>
              <h4 className="font-semibold mb-2">Recommended Filters</h4>
              <div className="space-y-2">
                {suggestions.filters.map((filter, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg text-sm"
                  >
                    {filter}
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Tips */}
            {suggestions.additional_tips && (
              <div>
                <h4 className="font-semibold mb-2">Pro Tips</h4>
                <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                  <p className="text-sm text-gray-700">{suggestions.additional_tips}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Selected Caption Display */}
        {selectedCaption && (
          <div>
            <label className="block text-sm font-medium mb-2">Selected Caption:</label>
            <Textarea
              value={selectedCaption}
              onChange={(e) => setSelectedCaption(e.target.value)}
              className="min-h-[80px]"
            />
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Main Content */}
      <div className="min-h-screen">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'search' && renderSearch()}
        {activeTab === 'messages' && renderMessages()}
        {activeTab === 'profile' && renderProfile()}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
        <div className="flex items-center justify-around p-3">
          <button
            onClick={() => setActiveTab('home')}
            className={`p-2 ${activeTab === 'home' ? 'text-black' : 'text-gray-400'}`}
          >
            <FaHome className="text-2xl" />
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`p-2 ${activeTab === 'search' ? 'text-black' : 'text-gray-400'}`}
          >
            <FaSearch className="text-2xl" />
          </button>
          <button
            onClick={() => setShowCamera(true)}
            className="p-2 text-gray-800"
          >
            <div className="w-8 h-8 border-2 border-black rounded-lg flex items-center justify-center">
              <FaPlus className="text-xl" />
            </div>
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`p-2 ${activeTab === 'messages' ? 'text-black' : 'text-gray-400'} relative`}
          >
            <FaPaperPlane className="text-2xl" />
            {messages.some(m => m.unread) && (
              <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`p-2 ${activeTab === 'profile' ? 'text-black' : 'text-gray-400'}`}
          >
            <FaUser className="text-2xl" />
          </button>
        </div>
      </div>

      {/* Camera Modal */}
      {showCamera && renderCamera()}

      {/* Content Creation Modal */}
      {showContentCreation && renderContentCreation()}
    </div>
  )
}
