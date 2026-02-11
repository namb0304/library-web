// ■ 1. Reactの基本機能
import { useState, useEffect } from 'react';

// ■ 2. Chakra UI (デザインパーツ) のインポート
// ----------------------------------------------------
// Box, Container: <div>のような箱。レイアウトに使います。
// Heading: <h1>などの見出し。
// Text: <p>などの文章。
// Input: 入力フォーム。
// Button: ボタン。
// Stack, HStack: 要素を縦や横にきれいに並べるための整列機能。
// Card, CardBody: 白い枠（カード）のデザイン。
// useToast: 「登録しました！」などの通知をポンと出す機能。
// ----------------------------------------------------
import { 
  Box, Container, Heading, Text, Input, Button, 
  Stack, HStack, Card, CardBody, useToast, IconButton
} from '@chakra-ui/react';

// アイコン（ゴミ箱マークや編集マーク）を使うためのライブラリ
// ※もしアイコンが出ない場合は pnpm add react-icons を実行してください
// 今回は文字で代用するので、もし入れたかったら後で追加しましょう。

function App() {
  // ■ 3. データ管理（State）
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [editingId, setEditingId] = useState(null);

  // [★追加] 通知（トースト）を使うための準備
  const toast = useToast();

  // ■ 4. 起動時の処理
  useEffect(() => {
    fetchBooks();
  }, []);

  // データ取得 (GET)
  const fetchBooks = () => {
    fetch('http://localhost:8080/books')
      .then(res => res.json())
      .then(data => setBooks(data))
      .catch(err => console.error("エラー:", err));
  };

  // ■ 5. 送信処理 (POST / PUT)
  const handleSubmit = () => {
    if (!title || !author) {
      // [★追加] 入力が空なら、赤い通知を出して教えてあげる
      toast({
        title: "入力エラー",
        description: "タイトルと著者名を入力してください。",
        status: "error", // 色が変わる（赤）
        duration: 3000,  // 3秒で消える
        isClosable: true,
      });
      return;
    }

    const bookData = { title, author };

    if (editingId) {
      // --- 更新モード (PUT) ---
      fetch(`http://localhost:8080/books/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData),
      }).then(() => {
        resetForm();
        fetchBooks();
        // [★追加] 成功通知（緑）
        toast({ title: "更新完了！", status: "success", duration: 3000 });
      });
    } else {
      // --- 新規登録モード (POST) ---
      fetch('http://localhost:8080/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData),
      }).then(() => {
        resetForm();
        fetchBooks();
        toast({ title: "登録完了！", status: "success", duration: 3000 });
      });
    }
  };

  // フォームをきれいにする関数
  const resetForm = () => {
    setTitle("");
    setAuthor("");
    setEditingId(null);
  };

  // ■ 6. 削除処理 (DELETE)
  const handleDelete = (id) => {
    fetch(`http://localhost:8080/books/${id}`, { method: 'DELETE' })
      .then(() => {
        fetchBooks();
        toast({ title: "削除しました", status: "info", duration: 3000 });
      });
  };

  // ■ 7. 編集ボタン処理
  const handleEdit = (book) => {
    setEditingId(book.id);
    setTitle(book.title);
    setAuthor(book.author);
    // [★追加] 編集ボタンを押したら、フォームがある上の方へスクロールする
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ■ 8. 画面のデザイン (JSX with Chakra UI)
  return (
    // <Box>: 背景色をつけたりする大きな箱
    // minH="100vh": 画面の高さいっぱいに広げる
    // bg="gray.50": 薄いグレーの背景色でオシャレに
    <Box minH="100vh" bg="gray.50" py={10}>
      
      {/* <Container>: コンテンツを中央に寄せて、幅を制限する（スマホでもPCでも見やすく） */}
      <Container maxW="container.md">
        
        {/* タイトルエリア */}
        <Stack spacing={2} mb={8} textAlign="center">
          <Heading as="h1" size="xl" color="teal.500">
            📚 私の本棚アプリ
          </Heading>
          <Text fontSize="lg" color="gray.600">
            お気に入りの本を記録して管理しよう
          </Text>
        </Stack>

        {/* 入力フォームエリア（白いカードに乗せる） */}
        <Card mb={8} shadow="md" borderRadius="lg">
          <CardBody>
            <Stack spacing={4}>
              <Heading size="md" color="gray.700">
                {editingId ? "✏️ 本の情報を修正" : "📖 新しい本を登録"}
              </Heading>
              
              {/* 横並びにする HStack */}
              <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
                <Input 
                  placeholder="タイトル (例: こころ)" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  bg="white"
                />
                <Input 
                  placeholder="著者名 (例: 夏目漱石)" 
                  value={author} 
                  onChange={(e) => setAuthor(e.target.value)}
                  bg="white"
                />
              </Stack>

              {/* ボタンエリア */}
              <HStack spacing={4} justify="flex-end">
                {editingId && (
                  <Button variant="ghost" onClick={resetForm}>
                    キャンセル
                  </Button>
                )}
                <Button 
                  colorScheme={editingId ? "green" : "teal"} // 編集中は緑、通常は青緑
                  onClick={handleSubmit}
                  px={8} // 横幅を広めに
                >
                  {editingId ? "更新する" : "登録する"}
                </Button>
              </HStack>
            </Stack>
          </CardBody>
        </Card>
        
        {/* 本の一覧エリア */}
        <Heading size="md" mb={4} color="gray.700">
          登録されている本 ({books.length}冊)
        </Heading>

        <Stack spacing={4}>
          {books.map((book) => (
            // 1つ1つの本をカードにする
            <Card key={book.id} shadow="sm" _hover={{ shadow: 'md' }} transition="0.2s">
              <CardBody>
                <HStack justify="space-between">
                  {/* 左側: 本の情報 */}
                  <Box>
                    <Heading size="sm" mb={1}>{book.title}</Heading>
                    <Text fontSize="sm" color="gray.500">著: {book.author}</Text>
                  </Box>

                  {/* 右側: 操作ボタン */}
                  <HStack spacing={2}>
                    <Button size="sm" colorScheme="yellow" onClick={() => handleEdit(book)}>
                      編集
                    </Button>
                    <Button size="sm" colorScheme="red" variant="outline" onClick={() => handleDelete(book.id)}>
                      削除
                    </Button>
                  </HStack>
                </HStack>
              </CardBody>
            </Card>
          ))}
          
          {books.length === 0 && (
            <Text textAlign="center" color="gray.400" mt={10}>
              まだ本が登録されていません。<br/>上のフォームから追加してみましょう！
            </Text>
          )}
        </Stack>

      </Container>
    </Box>
  );
}

export default App;