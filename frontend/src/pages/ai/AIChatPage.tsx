
// import { useState, useRef, useEffect } from 'react'
// import { useLocation, Link } from 'react-router-dom'
// import {
//   Bot,
//   User,
//   Send,
//   Sparkles,
//   Footprints,
//   RotateCcw,
//   MessageCircle,
//   ShoppingBag,
//   Tag,
// } from 'lucide-react'

// type Message = {
//   id: number
//   role: 'user' | 'assistant'
//   content: string
// }

// type AIProduct = {
//   id: number
//   name: string
//   brand: string
//   price: number
//   description: string
//   selectedSize: number | null
// }


// type AIProfile = {
//   fullName: string
//   email: string
//   footLength: string
//   footWidth: string
//   shoeSize: string
//   style: string
// }

// function getAIProfile(): AIProfile | null {
//   try {
//     if (localStorage.getItem('solemate_is_logged_in') !== 'true') return null

//     const user = JSON.parse(
//       localStorage.getItem('solemate_current_user') || 'null'
//     )

//     if (!user?.email) return null

//     const savedProfile = JSON.parse(
//       localStorage.getItem(`solemate_profile_${user.email}`) || '{}'
//     )

//     return {
//       fullName: user.fullName || 'bạn',
//       email: user.email,
//       footLength: savedProfile.footLength || '',
//       footWidth: savedProfile.footWidth || '',
//       shoeSize: savedProfile.shoeSize || '',
//       style: savedProfile.style || '',
//     }
//   } catch {
//     return null
//   }
// }

// function getProfileSummary(profile: AIProfile | null) {
//   if (!profile) {
//     return 'Bạn chưa đăng nhập hoặc chưa có hồ sơ cá nhân được lưu. Hãy đăng nhập và cập nhật thông số bàn chân trong mục Hồ sơ của tôi để nhận tư vấn cá nhân hóa.'
//   }

//   const details = [
//     profile.footLength ? `Chiều dài bàn chân: ${profile.footLength} cm` : '',
//     profile.footWidth ? `Chiều rộng bàn chân: ${profile.footWidth} cm` : '',
//     profile.shoeSize ? `Size thường dùng: ${profile.shoeSize}` : '',
//     profile.style ? `Phong cách yêu thích: ${profile.style}` : '',
//   ].filter(Boolean)

//   return details.length
//     ? `Thông tin hồ sơ của bạn: ${details.join(' · ')}.`
//     : 'Bạn đã đăng nhập nhưng chưa cập nhật thông số bàn chân và sở thích trong hồ sơ.'
// }

// function getAIResponse(
//   message: string,
//   product?: AIProduct,
//   profile: AIProfile | null = null
// ) {
//   const question = message.toLowerCase()

//   const productInfo = product
//     ? `\n\nSản phẩm đang tư vấn: ${product.name} (${product.brand}), giá ${product.price.toLocaleString('vi-VN')}đ.`
//     : ''
//   const profileSummary = getProfileSummary(profile)

//   // TƯ VẤN SIZE
//   if (
//     question.includes('size') ||
//     question.includes('kích thước') ||
//     question.includes('26 cm') ||
//     question.includes('26cm')
//   ) {
//     if (product) {
//       return `Mình sẽ tư vấn kích thước cho đôi ${product.name} nhé!

// ${
//   product.selectedSize
//     ? `Bạn đang chọn size ${product.selectedSize}.`
//     : 'Bạn chưa chọn size cho sản phẩm này.'
// }

// Để tư vấn chính xác hơn, bạn hãy cung cấp chiều dài và chiều rộng bàn chân (cm).

// Lưu ý: Size giày có thể khác nhau tùy thương hiệu và form giày. Bạn nên đối chiếu bảng size chính thức của sản phẩm trước khi đặt hàng.${productInfo}`
//     }

//     if (profile?.footLength || profile?.footWidth || profile?.shoeSize) {
//       return `Mình đã tham khảo hồ sơ của bạn. ${profileSummary}

// Bạn có thể dùng size ${profile.shoeSize || 'thường dùng'} làm mốc ban đầu. Hãy đối chiếu chiều dài ${profile.footLength || 'chưa cập nhật'} cm và chiều rộng ${profile.footWidth || 'chưa cập nhật'} cm với bảng size chính thức của thương hiệu.

// Đây là gợi ý tham khảo vì mỗi hãng và mỗi form giày có thể khác nhau. Bạn nên thử giày hoặc kiểm tra bảng size của sản phẩm trước khi đặt hàng.`
//     }

//     return `Để chọn size giày phù hợp, bạn nên đo chiều dài và chiều rộng bàn chân.

// ${profileSummary}

// Bạn hãy cập nhật chiều dài, chiều rộng bàn chân và size thường dùng trong mục Hồ sơ của tôi, hoặc gửi các số đo cho mình nhé!`
//   }

//   // TƯ VẤN PHONG CÁCH
//   if (
//     question.includes('phong cách') ||
//     question.includes('streetwear') ||
//     question.includes('phối đồ') ||
//     question.includes('đường phố')
//   ) {
//     return product
//       ? `Về phong cách, đôi ${product.name} có thể được cân nhắc phối cùng:

// • Quần jeans và áo thun basic.
// • Quần jogger và áo hoodie.
// • Trang phục thể thao năng động.

// Bạn nên lựa chọn màu sắc trang phục hài hòa với màu giày để tạo tổng thể đẹp mắt.

// Mình cũng có thể tư vấn phối đồ theo phong cách bạn yêu thích nhé!${productInfo}`
//       : `Mình đã tham khảo sở thích của bạn. ${profileSummary}

// ${profile?.style
//   ? `Với phong cách ${profile.style.toLowerCase()}, bạn có thể ưu tiên những đôi giày có thiết kế và màu sắc dễ phối với trang phục thường ngày.`
//   : 'Bạn chưa chọn phong cách yêu thích trong hồ sơ. Hãy cập nhật mục Sở thích của tôi để mình tư vấn sát hơn.'}

// Bạn muốn tìm giày đi học, đi làm, đi chơi hay tập luyện?`
//   }

//   // TƯ VẤN CHẠY BỘ
//   if (
//     question.includes('chạy bộ') ||
//     question.includes('thể thao') ||
//     question.includes('tập gym')
//   ) {
//     return product
//       ? `Về nhu cầu vận động, mình sẽ xem xét đôi ${product.name} nhé!

// Thông tin mô tả sản phẩm:
// ${product.description}

// Bạn nên cân nhắc mục đích sử dụng, độ vừa chân, độ bám và cảm giác thoải mái khi vận động.

// Bạn thường chạy bộ đường dài, chạy nhẹ nhàng hay tập luyện trong phòng gym?${productInfo}`
//       : `Khi chọn giày chạy bộ, bạn nên ưu tiên:

// • Trọng lượng nhẹ.
// • Đệm giày phù hợp.
// • Độ bám tốt.
// • Kích thước vừa chân.

// Bạn thường chạy bộ ngoài trời hay tập luyện trong phòng gym?`
//   }

//   // TƯ VẤN GIÁ
//   if (
//     question.includes('giá') ||
//     question.includes('bao nhiêu tiền') ||
//     question.includes('giá tiền')
//   ) {
//     return product
//       ? `Đôi ${product.name} hiện có giá ${product.price.toLocaleString('vi-VN')}đ trên giao diện SoleMate AI.

// Bạn có thể cân nhắc ngân sách và nhu cầu sử dụng trước khi quyết định mua nhé!`
//       : 'Bạn đang muốn tìm giày trong khoảng ngân sách bao nhiêu? Mình sẽ giúp bạn tham khảo lựa chọn phù hợp.'
//   }

//   // TƯ VẤN DỰA TRÊN HỒ SƠ CÁ NHÂN
//   if (
//     question.includes('hồ sơ') ||
//     question.includes('thông tin của tôi') ||
//     question.includes('phù hợp với tôi') ||
//     question.includes('cá nhân hóa')
//   ) {
//     return `Mình đã kiểm tra thông tin cá nhân hiện có. ${profileSummary}

// Mình sẽ dùng các thông tin này làm cơ sở tham khảo khi tư vấn size và phong cách. Bạn vẫn nên đối chiếu bảng size của từng thương hiệu trước khi mua nhé!`
//   }

//   // TƯ VẤN SẢN PHẨM
//   if (product) {
//     return `Mình đang tư vấn cho bạn về đôi ${product.name} của thương hiệu ${product.brand}.

// Mô tả sản phẩm:
// ${product.description}

// Bạn có thể hỏi mình về:
// • Cách chọn size.
// • Mục đích sử dụng.
// • Phong cách phối đồ.
// • Giá và thông tin sản phẩm.

// Bạn muốn tìm hiểu thêm điều gì về đôi giày này?`
//   }

//   return `Cảm ơn ${profile?.fullName || 'bạn'} đã sử dụng SoleMate AI!

// ${profileSummary}

// Mình có thể dựa trên thông tin này để tư vấn size và phong cách phù hợp hơn. Bạn hãy cho mình biết nhu cầu sử dụng hoặc ngân sách dự kiến nhé!`
// }

// function AIChatPage() {
//   const location = useLocation()

//   // NHẬN DỮ LIỆU TỪ TRANG CHI TIẾT SẢN PHẨM
//   const product = location.state?.product as AIProduct | undefined
//   const [profile, setProfile] = useState<AIProfile | null>(getAIProfile)

//   useEffect(() => {
//     const syncProfile = () => setProfile(getAIProfile())

//     window.addEventListener('storage', syncProfile)
//     window.addEventListener('solemate-auth-updated', syncProfile)

//     return () => {
//       window.removeEventListener('storage', syncProfile)
//       window.removeEventListener('solemate-auth-updated', syncProfile)
//     }
//   }, [])

//   const createWelcomeMessage = (): Message => ({
//     id: Date.now(),
//     role: 'assistant',
//     content: product
//       ? `Xin chào! Mình là SoleMate AI 👟

// Mình thấy bạn đang quan tâm đến ${product.name} của ${product.brand}.

// Mình có thể giúp bạn tư vấn size, phong cách phối đồ và mục đích sử dụng đôi giày này.

// Bạn muốn tìm hiểu điều gì trước?`
//       : `Xin chào! Mình là SoleMate AI 👟

// Mình có thể giúp bạn chọn size giày, tìm kiếm sản phẩm và tư vấn phong cách phù hợp.

// Bạn muốn tìm hiểu điều gì hôm nay?`,
//   })

//   const [input, setInput] = useState('')

//   const [messages, setMessages] = useState<Message[]>([
//     createWelcomeMessage(),
//   ])

//   const bottomRef = useRef<HTMLDivElement>(null)

//   // TỰ ĐỘNG CUỘN XUỐNG TIN NHẮN MỚI
//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({
//       behavior: 'smooth',
//     })
//   }, [messages])

//   // GỬI TIN NHẮN
//   const sendMessage = (text: string) => {
//     const content = text.trim()

//     if (!content) return

//     const userMessage: Message = {
//       id: Date.now(),
//       role: 'user',
//       content,
//     }

//     const aiMessage: Message = {
//       id: Date.now() + 1,
//       role: 'assistant',
//       content: getAIResponse(content, product, profile),
//     }

//     setMessages((prev) => [
//       ...prev,
//       userMessage,
//       aiMessage,
//     ])

//     setInput('')
//   }

//   // LÀM MỚI CUỘC TRÒ CHUYỆN
//   const resetChat = () => {
//     setMessages([createWelcomeMessage()])
//     setInput('')
//   }

//   // CÂU HỎI GỢI Ý
//   const suggestions = product
//     ? [
//         'Đôi giày này có phù hợp với tôi không?',
//         'Tư vấn chọn size cho đôi giày này',
//         'Đôi giày này phối đồ như thế nào?',
//         'Đôi giày này phù hợp để chạy bộ không?',
//       ]
//     : [
//         'Tôi có bàn chân dài 26 cm nên đi size bao nhiêu?',
//         'Gợi ý giày sneaker để đi học',
//         'Tôi thích phong cách streetwear',
//         'Tư vấn giày phù hợp để chạy bộ',
//       ]

//   return (
//     <div className="min-h-screen bg-[#F8F7F3] py-10 px-4">

//       <div className="max-w-5xl mx-auto">

//         {/* HEADER */}
//         <div className="text-center mb-8">

//           <div className="inline-flex items-center gap-2
//             bg-blue-100 text-blue-600 px-4 py-2
//             rounded-full font-bold text-sm">
//             <Sparkles size={17} />
//             TRỢ LÝ AI SOLEMATE
//           </div>

//           <h1 className="text-3xl md:text-4xl
//             font-black mt-5">
//             Tìm đôi giày dành riêng cho bạn
//           </h1>

//           <p className="text-gray-500 mt-3">
//             Hỏi AI để được tư vấn chọn giày và size phù hợp.
//           </p>

//         </div>

//         {/* SẢN PHẨM ĐANG TƯ VẤN */}
//         {product && (
//           <div className="bg-white border border-blue-100
//             rounded-2xl p-5 mb-6 shadow-sm">

//             <div className="flex items-center gap-2
//               text-blue-600 font-bold text-sm mb-4">
//               <ShoppingBag size={18} />
//               SẢN PHẨM BẠN ĐANG QUAN TÂM
//             </div>

//             <div className="flex flex-wrap items-center
//               justify-between gap-4">

//               <div>
//                 <p className="text-xs font-bold text-gray-400">
//                   {product.brand}
//                 </p>

//                 <h2 className="font-black text-lg mt-1">
//                   {product.name}
//                 </h2>

//                 <div className="flex flex-wrap items-center
//                   gap-3 mt-2">

//                   <span className="text-blue-600 font-bold">
//                     {product.price.toLocaleString('vi-VN')}đ
//                   </span>

//                   {product.selectedSize && (
//                     <span className="text-sm text-gray-500">
//                       Size đã chọn: {product.selectedSize}
//                     </span>
//                   )}

//                 </div>
//               </div>

//               <div className="bg-blue-50 text-blue-600
//                 p-3 rounded-xl">
//                 <Tag size={25} />
//               </div>

//             </div>

//             <Link
//               to={`/products/${product.id}`}
//               className="inline-block text-blue-600
//                 font-semibold text-sm mt-4 hover:underline"
//             >
//               Xem lại sản phẩm →
//             </Link>

//           </div>
//         )}

//         {/* CHAT BOX */}
//         <div className="bg-white rounded-3xl
//           shadow-sm border overflow-hidden">

//           {/* CHAT HEADER */}
//           <div className="bg-blue-600 text-white p-5
//             flex items-center justify-between">

//             <div className="flex items-center gap-3">

//               <div className="bg-white/20 p-3 rounded-xl">
//                 <Bot size={26} />
//               </div>

//               <div>
//                 <h2 className="font-black text-lg">
//                   SoleMate AI Assistant
//                 </h2>

//                 <p className="text-blue-100 text-sm">
//                   {product
//                     ? `Đang tư vấn ${product.name}`
//                     : 'Trợ lý tư vấn giày'}
//                 </p>
//               </div>

//             </div>

//             <button
//               type="button"
//               onClick={resetChat}
//               className="p-3 rounded-xl hover:bg-white/20"
//               title="Làm mới cuộc trò chuyện"
//             >
//               <RotateCcw size={20} />
//             </button>

//           </div>

//           {/* MESSAGE AREA */}
//           <div className="h-[480px] overflow-y-auto
//             p-5 md:p-8 space-y-6 bg-gray-50">

//             {messages.map((message) => (
//               <div
//                 key={message.id}
//                 className={`flex gap-3 ${
//                   message.role === 'user'
//                     ? 'justify-end'
//                     : 'justify-start'
//                 }`}
//               >

//                 {message.role === 'assistant' && (
//                   <div className="w-10 h-10 shrink-0
//                     rounded-full bg-blue-100 text-blue-600
//                     flex items-center justify-center">
//                     <Bot size={22} />
//                   </div>
//                 )}

//                 <div
//                   className={`max-w-[85%] rounded-2xl p-4 ${
//                     message.role === 'user'
//                       ? 'bg-blue-600 text-white rounded-tr-none'
//                       : 'bg-white text-gray-700 shadow-sm rounded-tl-none'
//                   }`}
//                 >
//                   <p className="whitespace-pre-line
//                     leading-7 text-sm">
//                     {message.content}
//                   </p>
//                 </div>

//                 {message.role === 'user' && (
//                   <div className="w-10 h-10 shrink-0
//                     rounded-full bg-orange-100 text-orange-600
//                     flex items-center justify-center">
//                     <User size={22} />
//                   </div>
//                 )}

//               </div>
//             ))}

//             <div ref={bottomRef} />

//           </div>

//           {/* GỢI Ý */}
//           <div className="p-5 border-t">

//             <div className="flex items-center gap-2 mb-3">
//               <MessageCircle size={17}
//                 className="text-blue-600" />

//               <span className="font-bold text-sm">
//                 {product
//                   ? 'Câu hỏi về sản phẩm'
//                   : 'Bạn có thể hỏi'}
//               </span>
//             </div>

//             <div className="flex flex-wrap gap-2">

//               {suggestions.map((item) => (
//                 <button
//                   key={item}
//                   type="button"
//                   onClick={() => sendMessage(item)}
//                   className="text-sm text-gray-600 border
//                     rounded-full px-4 py-2 hover:border-blue-600
//                     hover:text-blue-600 transition"
//                 >
//                   {item}
//                 </button>
//               ))}

//             </div>
//           </div>

//           {/* INPUT */}
//           <form
//             onSubmit={(e) => {
//               e.preventDefault()
//               sendMessage(input)
//             }}
//             className="p-5 border-t flex gap-3"
//           >

//             <input
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               placeholder="Nhập câu hỏi của bạn..."
//               className="flex-1 min-w-0 bg-gray-100
//                 rounded-xl px-5 py-4 outline-none
//                 focus:ring-2 focus:ring-blue-500"
//             />

//             <button
//               type="submit"
//               disabled={!input.trim()}
//               className="bg-blue-600 text-white px-5
//                 rounded-xl hover:bg-blue-700
//                 disabled:opacity-40 transition"
//             >
//               <Send size={21} />
//             </button>

//           </form>

//         </div>

//         {/* NOTE */}
//         <div className="flex items-center justify-center
//           gap-2 text-gray-400 text-xs mt-5">

//           <Footprints size={15} />

//           <span>
//             Phiên bản thử nghiệm sử dụng dữ liệu mẫu,
//             chưa kết nối mô hình AI thật.
//           </span>

//         </div>

//       </div>
//     </div>
//   )
// }

// export default AIChatPage


import { useState, useRef, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import {
  Bot,
  User,
  Send,
  Sparkles,
  Footprints,
  RotateCcw,
  MessageCircle,
  ShoppingBag,
  Tag,
  History,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'

import api from '../../services/api'

type MessageProduct = {
  product_id: number
  name: string
  brand: string
  description?: string
  base_price: number | string
  recommendation_score?: number
  variants?: {
    size: number | string
    color?: string
    stock_quantity?: number
  }[]
}

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
  products?: MessageProduct[]
}

type AIProduct = {
  id: number
  name: string
  brand: string
  price: number
  description: string
  selectedSize: number | null
}

type ChatHistory = {
  chat_id: number
  user_message: string
  ai_response: string
  created_at: string
}

type AIProfile = {
  fullName: string
  email: string
  footLength: string
  footWidth: string
  shoeSize: string
  style: string
}

function getAIProfile(): AIProfile | null {
  try {
    const user = JSON.parse(
      localStorage.getItem('solemate_current_user') || 'null'
    )

    if (!user?.email) return null

    const savedProfile = JSON.parse(
      localStorage.getItem(`solemate_profile_${user.email}`) || '{}'
    )

    return {
      fullName: user.fullName || user.full_name || 'bạn',
      email: user.email,
      footLength: savedProfile.footLength || '',
      footWidth: savedProfile.footWidth || '',
      shoeSize: savedProfile.shoeSize || '',
      style: savedProfile.style || '',
    }
  } catch {
    return null
  }
}

function getProfileSummary(profile: AIProfile | null) {
  if (!profile) {
    return 'Bạn chưa có thông tin hồ sơ cá nhân được lưu.'
  }

  const details = [
    profile.footLength
      ? `Chiều dài bàn chân: ${profile.footLength} cm`
      : '',
    profile.footWidth
      ? `Chiều rộng bàn chân: ${profile.footWidth} cm`
      : '',
    profile.shoeSize
      ? `Size thường dùng: ${profile.shoeSize}`
      : '',
    profile.style
      ? `Phong cách yêu thích: ${profile.style}`
      : '',
  ].filter(Boolean)

  return details.length
    ? details.join(' · ')
    : 'Bạn chưa cập nhật số đo bàn chân và sở thích trong hồ sơ.'
}

function formatPrice(price: number | string) {
  return Number(price || 0).toLocaleString('vi-VN') + 'đ'
}

function getErrorMessage(error: any) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Đã xảy ra lỗi. Vui lòng thử lại.'
  )
}

function AIChatPage() {
  const location = useLocation()

  const product = location.state?.product as AIProduct | undefined

  const [profile, setProfile] = useState<AIProfile | null>(getAIProfile)

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState<ChatHistory[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const [messages, setMessages] = useState<Message[]>([
    {
      id: Date.now(),
      role: 'assistant',
      content: product
        ? `Xin chào! Mình là SoleMate AI 👟

Mình thấy bạn đang quan tâm đến ${product.name} của ${product.brand}.

Mình có thể giúp bạn tư vấn size, phong cách phối đồ và mục đích sử dụng đôi giày này.

Bạn muốn tìm hiểu điều gì trước?`
        : `Xin chào! Mình là SoleMate AI 👟

Mình có thể giúp bạn:
• Tư vấn chọn size giày.
• Tìm giày theo ngân sách.
• Tư vấn phong cách phù hợp.
• Đề xuất sản phẩm theo sở thích.
• Tìm giày chạy bộ, tập gym và đi học.

Bạn muốn tìm hiểu điều gì hôm nay?`,
    },
  ])

  const bottomRef = useRef<HTMLDivElement>(null)

  const isAuthenticated = Boolean(
    localStorage.getItem('solemate_token')
  )

  useEffect(() => {
    const syncProfile = () => setProfile(getAIProfile())

    window.addEventListener('storage', syncProfile)
    window.addEventListener('solemate-auth-updated', syncProfile)

    return () => {
      window.removeEventListener('storage', syncProfile)
      window.removeEventListener(
        'solemate-auth-updated',
        syncProfile
      )
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  // =========================================
  // LẤY LỊCH SỬ CHAT
  // =========================================
  const loadHistory = async () => {
    if (!isAuthenticated) return

    try {
      setHistoryLoading(true)

      const response = await api.get('/ai/history', {
        params: {
          page: 1,
          limit: 30,
        },
      })

      const data = response.data?.data

      setHistory(
        Array.isArray(data?.chats) ? data.chats : []
      )
    } catch (error) {
      console.error('Lỗi lấy lịch sử AI:', error)
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      loadHistory()
    }
  }, [])

  // =========================================
  // NHẬN DIỆN YÊU CẦU ĐỀ XUẤT SẢN PHẨM
  // =========================================
  const isRecommendationRequest = (message: string) => {
    const question = message.toLowerCase()

    const keywords = [
      'gợi ý giày',
      'gợi ý sản phẩm',
      'đề xuất giày',
      'đề xuất sản phẩm',
      'tìm giày',
      'tìm sản phẩm',
      'muốn mua giày',
      'chọn giày',
      'giày phù hợp',
      'giày nào phù hợp',
      'ngân sách',
      'giày đi học',
      'giày đi làm',
      'giày chạy bộ',
      'giày tập gym',
      'giày sneaker',
      'recommend',
    ]

    return keywords.some((keyword) =>
      question.includes(keyword)
    )
  }

  // =========================================
  // GỬI TIN NHẮN ĐẾN GEMINI
  // =========================================
  const sendMessage = async (text: string) => {
    const content = text.trim()

    if (!content || loading) return

    if (!isAuthenticated) {
      setErrorMessage(
        'Bạn cần đăng nhập để sử dụng SoleMate AI.'
      )
      return
    }

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setErrorMessage('')
    setLoading(true)

    try {
      let aiMessage: Message

      // GỬI YÊU CẦU ĐỀ XUẤT SẢN PHẨM
      if (isRecommendationRequest(content)) {
        const response = await api.post('/ai/recommend', {
          message: content,
        })

        const data = response.data?.data

        const recommendations: MessageProduct[] =
          Array.isArray(data?.recommendations)
            ? data.recommendations
            : []

        aiMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content:
            data?.answer ||
            'Đây là những sản phẩm mình tìm được cho bạn.',
          products: recommendations,
        }
      } else {
        // CHAT GEMINI THÔNG THƯỜNG
        const response = await api.post('/ai/chat', {
          message: content,
        })

        const data = response.data?.data

        aiMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content:
            data?.aiResponse ||
            'Mình chưa nhận được câu trả lời từ AI.',
        }
      }

      setMessages((prev) => [...prev, aiMessage])

      // CẬP NHẬT LỊCH SỬ SAU KHI CHAT THÀNH CÔNG
      loadHistory()
    } catch (error: any) {
      console.error('AI CHAT ERROR:', error)

      const message = getErrorMessage(error)

      setErrorMessage(message)

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: 'assistant',
          content:
            'Xin lỗi, hiện tại mình chưa thể xử lý yêu cầu này.\n\n' +
            message +
            '\n\nBạn vui lòng kiểm tra kết nối hoặc thử lại sau nhé!',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  // =========================================
  // XEM CHI TIẾT LỊCH SỬ
  // =========================================
  const openHistory = async (chatId: number) => {
    try {
      setHistoryLoading(true)
      setErrorMessage('')

      const response = await api.get(
        `/ai/history/${chatId}`
      )

      const chat = response.data?.data

      if (!chat) return

      setMessages([
        {
          id: Date.now(),
          role: 'user',
          content: chat.user_message || '',
        },
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: chat.ai_response || '',
        },
      ])

      setShowHistory(false)
    } catch (error) {
      console.error('Lỗi xem lịch sử:', error)
      setErrorMessage(getErrorMessage(error))
    } finally {
      setHistoryLoading(false)
    }
  }

  // =========================================
  // XÓA LỊCH SỬ
  // =========================================
  const deleteHistory = async (chatId: number) => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa lượt tư vấn này không?'
    )

    if (!confirmed) return

    try {
      await api.delete(`/ai/history/${chatId}`)

      setHistory((prev) =>
        prev.filter((item) => item.chat_id !== chatId)
      )
    } catch (error) {
      console.error('Lỗi xóa lịch sử:', error)
      setErrorMessage(getErrorMessage(error))
    }
  }

  // =========================================
  // LÀM MỚI CUỘC TRÒ CHUYỆN
  // =========================================
  const resetChat = () => {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        content:
          'Xin chào! Mình là SoleMate AI 👟\n\nBạn muốn mình tư vấn chọn size, tìm giày hay đề xuất sản phẩm phù hợp?',
      },
    ])

    setInput('')
    setErrorMessage('')
  }

  // =========================================
  // CÂU HỎI GỢI Ý
  // =========================================
  const suggestions = product
    ? [
        'Đôi giày này có phù hợp với tôi không?',
        'Tư vấn chọn size cho đôi giày này',
        'Đôi giày này phối đồ như thế nào?',
        'Đôi giày này phù hợp để chạy bộ không?',
      ]
    : [
        'Tôi có bàn chân dài 26 cm nên đi size bao nhiêu?',
        'Gợi ý giày sneaker để đi học',
        'Tôi thích phong cách streetwear',
        'Tư vấn giày phù hợp để chạy bộ',
        'Tìm giày có giá dưới 1 triệu',
      ]

  return (
    <div className="min-h-screen bg-[#F8F7F3] py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full font-bold text-sm">
            <Sparkles size={17} />
            TRỢ LÝ AI SOLEMATE
          </div>

          <h1 className="text-3xl md:text-4xl font-black mt-5">
            Tìm đôi giày dành riêng cho bạn
          </h1>

          <p className="text-gray-500 mt-3">
            Hỏi AI để được tư vấn chọn giày và size phù hợp.
          </p>
        </div>

        {/* CHƯA ĐĂNG NHẬP */}
        {!isAuthenticated && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-yellow-800">
                Bạn cần đăng nhập để sử dụng AI
              </p>
              <p className="text-sm text-yellow-700 mt-1">
                Đăng nhập để được tư vấn cá nhân hóa và lưu lịch sử.
              </p>
            </div>

            <Link
              to="/login"
              className="bg-blue-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-blue-700"
            >
              Đăng nhập
            </Link>
          </div>
        )}

        {/* SẢN PHẨM ĐANG TƯ VẤN */}
        {product && (
          <div className="bg-white border border-blue-100 rounded-2xl p-5 mb-6 shadow-sm">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-sm mb-4">
              <ShoppingBag size={18} />
              SẢN PHẨM BẠN ĐANG QUAN TÂM
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-gray-400">
                  {product.brand}
                </p>

                <h2 className="font-black text-lg mt-1">
                  {product.name}
                </h2>

                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span className="text-blue-600 font-bold">
                    {formatPrice(product.price)}
                  </span>

                  {product.selectedSize && (
                    <span className="text-sm text-gray-500">
                      Size đã chọn: {product.selectedSize}
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <Tag size={25} />
              </div>
            </div>

            <Link
              to={`/products/${product.id}`}
              className="inline-block text-blue-600 font-semibold text-sm mt-4 hover:underline"
            >
              Xem lại sản phẩm →
            </Link>
          </div>
        )}

        {/* THÔNG TIN CÁ NHÂN */}
        {profile && (
          <div className="bg-white border rounded-2xl p-5 mb-6">
            <div className="flex items-center gap-2 text-blue-600 font-bold mb-2">
              <Footprints size={20} />
              THÔNG TIN CÁ NHÂN HÓA
            </div>

            <p className="text-sm text-gray-600">
              {getProfileSummary(profile)}
            </p>

            <Link
              to="/profile"
              className="inline-block text-blue-600 text-sm font-semibold mt-3 hover:underline"
            >
              Cập nhật hồ sơ của tôi →
            </Link>
          </div>
        )}

        {/* CHAT BOX */}
        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">

          {/* CHAT HEADER */}
          <div className="bg-blue-600 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-xl">
                <Bot size={26} />
              </div>

              <div>
                <h2 className="font-black text-lg">
                  SoleMate AI Assistant
                </h2>

                <p className="text-blue-100 text-sm">
                  Trợ lý tư vấn giày thông minh
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setShowHistory(!showHistory)
                    if (!showHistory) loadHistory()
                  }}
                  title="Lịch sử tư vấn"
                  className="p-3 rounded-xl hover:bg-white/20"
                >
                  <History size={20} />
                </button>
              )}

              <button
                type="button"
                onClick={resetChat}
                className="p-3 rounded-xl hover:bg-white/20"
                title="Làm mới cuộc trò chuyện"
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </div>

          {/* LỊCH SỬ CHAT */}
          {showHistory && (
            <div className="border-b bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800">
                  Lịch sử tư vấn
                </h3>

                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  className="text-gray-500 hover:text-red-500"
                >
                  <X size={20} />
                </button>
              </div>

              {historyLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="animate-spin text-blue-600" />
                </div>
              ) : history.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-5">
                  Chưa có lịch sử tư vấn.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {history.map((item) => (
                    <div
                      key={item.chat_id}
                      className="flex items-center gap-2 border rounded-xl p-3 hover:bg-gray-50"
                    >
                      <button
                        type="button"
                        onClick={() => openHistory(item.chat_id)}
                        className="flex-1 min-w-0 text-left"
                      >
                        <p className="font-semibold text-sm truncate">
                          {item.user_message}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString('vi-VN')
                            : ''}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteHistory(item.chat_id)}
                        title="Xóa lịch sử"
                        className="p-2 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={17} />
                      </button>

                      <ChevronRight size={16} className="text-gray-400" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MESSAGE AREA */}
          <div className="h-[480px] overflow-y-auto p-5 md:p-8 space-y-6 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="w-10 h-10 shrink-0 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                    <Bot size={22} />
                  </div>
                )}

                <div className="max-w-[85%] min-w-0">
                  <div
                    className={`rounded-2xl p-4 ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-white text-gray-700 shadow-sm rounded-tl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line leading-7 text-sm">
                      {message.content}
                    </p>
                  </div>

                  {/* SẢN PHẨM AI ĐỀ XUẤT */}
                  {message.products && message.products.length > 0 && (
                    <div className="mt-3 space-y-3">
                      {message.products.map((item) => (
                        <div
                          key={item.product_id}
                          className="bg-white border rounded-2xl p-4 shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs text-gray-400 font-bold">
                                {item.brand}
                              </p>

                              <h3 className="font-bold text-gray-900 mt-1">
                                {item.name}
                              </h3>

                              <p className="text-blue-600 font-bold mt-2">
                                {formatPrice(item.base_price)}
                              </p>
                            </div>

                            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl shrink-0">
                              <ShoppingBag size={22} />
                            </div>
                          </div>

                          {item.description && (
                            <p className="text-sm text-gray-500 mt-3 line-clamp-2">
                              {item.description}
                            </p>
                          )}

                          {item.variants && item.variants.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {[...new Set(
                                item.variants.map((variant) => variant.size)
                              )].slice(0, 8).map((size) => (
                                <span
                                  key={String(size)}
                                  className="text-xs bg-gray-100 px-2 py-1 rounded-lg"
                                >
                                  Size {size}
                                </span>
                              ))}
                            </div>
                          )}

                          {item.recommendation_score !== undefined && (
                            <p className="text-xs text-green-600 mt-3">
                              Mức độ phù hợp: {
                                Math.round(
                                  Number(item.recommendation_score) * 100
                                )
                              }%
                            </p>
                          )}

                          <Link
                            to={`/products/${item.product_id}`}
                            className="mt-4 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition"
                          >
                            Xem sản phẩm
                            <ChevronRight size={17} />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {message.role === 'user' && (
                  <div className="w-10 h-10 shrink-0 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                    <User size={22} />
                  </div>
                )}
              </div>
            ))}

            {/* ĐANG SUY NGHĨ */}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Bot size={22} />
                </div>

                <div className="bg-white shadow-sm rounded-2xl rounded-tl-none p-4 flex items-center gap-3">
                  <Loader2 size={18} className="animate-spin text-blue-600" />
                  <span className="text-sm text-gray-500">
                    SoleMate AI đang suy nghĩ...
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* THÔNG BÁO LỖI */}
          {errorMessage && (
            <div className="px-5 pt-4">
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* GỢI Ý */}
          <div className="p-5 border-t">
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle size={17} className="text-blue-600" />

              <span className="font-bold text-sm">
                {product
                  ? 'Câu hỏi về sản phẩm'
                  : 'Bạn có thể hỏi'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={loading || !isAuthenticated}
                  onClick={() => sendMessage(item)}
                  className="text-sm text-gray-600 border rounded-full px-4 py-2 hover:border-blue-600 hover:text-blue-600 disabled:opacity-40 transition"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* INPUT */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage(input)
            }}
            className="p-5 border-t flex gap-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isAuthenticated
                  ? 'Nhập câu hỏi của bạn...'
                  : 'Đăng nhập để trò chuyện với AI'
              }
              disabled={!isAuthenticated || loading}
              maxLength={4000}
              className="flex-1 min-w-0 bg-gray-100 rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading || !isAuthenticated}
              className="bg-blue-600 text-white px-5 rounded-xl hover:bg-blue-700 disabled:opacity-40 transition"
            >
              {loading ? (
                <Loader2 size={21} className="animate-spin" />
              ) : (
                <Send size={21} />
              )}
            </button>
          </form>
        </div>

        {/* GHI CHÚ */}
        <div className="flex items-center justify-center gap-2 text-gray-400 text-xs mt-5">
          <Footprints size={15} />

          <span>
            SoleMate AI sử dụng Gemini để tư vấn dựa trên dữ liệu sản phẩm và hồ sơ khách hàng.
          </span>
        </div>

      </div>
    </div>
  )
}

export default AIChatPage
