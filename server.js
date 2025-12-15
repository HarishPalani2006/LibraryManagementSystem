const mongoose = require('mongoose');
const multer = require('multer');
var express = require('express');
const path = require('path');
const { Double } = require('bson');
const { group } = require('console');
const fs = require('fs');

const session = require("express-session");


var app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(express.static(__dirname));
app.use(session({secret: "mysecretkey", resave: false,saveUninitialized: true }));

mongoose.connect("mongodb://localhost:27017/library",{ useNewUrlParser: true, useUnifiedTopology: true })
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.error("MongoDB connection error:", err));

const userSchema = new mongoose.Schema({
    username: { type: String, required: true,},
    email:  { type: String, required: true, unique: true,},
    password: String,
    position : String
});


const SU = mongoose.model("MyUser", userSchema,"user");
//--------------------------------------------------------------------------------------------------------------

const bookSchema = new mongoose.Schema({
    Id: { type: String, required: true, unique: true,},
    bookname:  { type: String, required: true,},
    author: String,
    group: String,
    borrow: String,
    avai: Boolean, 
    img: {data: Buffer,contentType: String}
});

const book = mongoose.model("Mybook", bookSchema,"book_info");
const storage = multer.memoryStorage(); // store in RAM
const upload = multer({ storage: storage });
//--------------------------------------------------------------------------------------------------------------
 app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
 
 app.get('/m', (req, res) => res.sendFile(path.join(__dirname, 'management_user.html')));
 app.get('/user', (req, res) => res.sendFile(path.join(__dirname, 'user.html')));
 app.get('/bor', (req, res) => res.sendFile(path.join(__dirname, 'borrow.html')));
 app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, 'sign_up.html')));
 app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
 app.get('/deletef', (req, res) => res.sendFile(path.join(__dirname, 'removebook.html')));
 app.get('/updatef', (req, res) => res.sendFile(path.join(__dirname, 'updatebook.html')));
 app.get('/add', (req, res) => res.sendFile(path.join(__dirname, 'addbook.html')));
 app.post('/index', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
 app.get('/forgot', (req, res) => res.sendFile(path.join(__dirname, 'forgot.html')));
 app.get('/verify', (req, res) => res.sendFile(path.join(__dirname, 'verify.html')));
 app.get('/reset', (req, res) => res.sendFile(path.join(__dirname, 'reset.html')));
 app.get('/bsearchpage', (req, res) => {
  res.sendFile(path.join(__dirname, 'booksearch.html'));
});
app.get("/book", (req, res) => {
  res.sendFile(path.join(__dirname, "book.html"));
});
 app.get('/logout', async function(req, res){
   
    try {
        res.clearCookie("email");
        res.clearCookie("uname");
        res.clearCookie("position");

        res.sendFile(path.join(__dirname, 'login.html'));

      } catch (err) {
        res.status(400).json({ error: err.message });
      }
  });

app.post('/save',async function(req, res){
    try {
        console.log("Request received through POST", req.body.username);
        const { username,email,password,position } = req.body;
        const user = new SU({username,email,password,position});
        await user.save();
        
        res.cookie('status', 'Successfully Register.....');
        res.sendFile(path.join(__dirname, 'sign_up.html'));

      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    });

    app.post('/show', async function(req, res) {
      try {
        const { email, password } = req.body;
        const user = await SU.findOne({ email, password });
    
        if (!user) {
          return res.status(401).json({ message: "Invalid email or password" });
        }
        console.log(user.email, user.password, user.position);
        
        res.cookie('email', user.email);
        res.cookie('uname', user.username);
        res.cookie('position', user.position);
        // Redirect without setting status manually
        if (user.position === "Staff") {
          return res.redirect("http://localhost:8000/m");
        } else {
          return res.redirect("http://localhost:8000/user");
        }
    
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });
    

// **UPDATING SINGLE DOCUMENT USING post **
app.post("/update", async (req, res) => {
    try {
      const { rno, name, age, gpa } = req.body;
      const user = await User.findOneAndUpdate({rno}, { name, age, gpa }, { new: true });
      if (!user) return res.status(404).json({ message: "User not found" });
      res.status(200).json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });


// **DELETING SINGLE DOCUMENT USING post **
app.post("/delete", async (req, res) => {
    try {
      const user = await User.findOneAndDelete({rno: req.body.rno});
      if (!user) return res.status(404).json({ message: "User not found" });
      res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
//  ------------------------------------------------------------------------
  //book management
  app.post('/bsave', upload.single('image'), async (req, res) => {
    try {
      const { Id, bookname, author, group, avai } = req.body;
      const file = req.file;
  
      const updateData = {
        Id,
        bookname,
        author,
        group,
        avai: avai === 'true'  // convert string to boolean
       
      };
  
      if (file) {
        updateData.img = {
          data: file.buffer,
          contentType: file.mimetype
        };
      }
  
      const result = await book( updateData).save();

  
      if (!result) {
        return res.status(404).send('Book not found');
      }
  
      res.send('Book updated successfully!');
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/bdelete', async (req, res) => {
    try {
      const { Id } = req.body;
  
      if (!Id) return res.status(400).send('Book Id is required');
  
      const result = await book.findOneAndDelete({ Id });
  
      if (!result) return res.status(404).send('Book not found');
  
      res.send('Book deleted successfully!');
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
 

app.post('/bupdate', upload.single('image'), async (req, res) => {
  try {
    const { Id, bookname, author, group, avai } = req.body;

    if (!Id) return res.status(400).send('Book Id is required');

    const updateData = {
      bookname,
      author,
      group,
      avai: avai === 'true'
    };

    if (req.file) {
      updateData.img = {
        data: req.file.buffer,
        contentType: req.file.mimetype
      };
    }

    const result = await book.findOneAndUpdate({ Id }, updateData, { new: true });

    if (!result) return res.status(404).send('Book not found');

    res.send('Book updated successfully!');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/bsearch', async (req, res) => {
  try {
    const { search, stype } = req.body;
    if (!search || !stype) return res.status(400).send('Both fields required');

    const query = {};
    query[stype] = search;

    const found = await book.find(query);

    if (!found || found.length === 0) return res.status(404).send('No books found');

    let resultHtml = '<h2>Search Results</h2>';
for (const b of found) {
  const imgTag = b.img?.data
    ? `<img src="data:${b.img.contentType};base64,${b.img.data.toString('base64')}" width="100"/>`
    : '';

  const borrowButton = b.avai
    ? `<button class="borrow-btn" data-bookid="${b.Id}">Borrow This Book</button>`
    : `<p><em>Not Available</em></p>`;

  resultHtml += `
    <div class="book-card" style="border:1px solid #ccc; padding:10px; margin:10px;">
      <p><strong>ID:</strong> ${b.Id}</p>
      <p><strong>Book Name:</strong> ${b.bookname}</p>
      <p><strong>Author:</strong> ${b.author}</p>
      <p><strong>Group:</strong> ${b.group}</p>
      <p><strong>Available:</strong> ${b.avai ? 'Yes' : 'No'}</p>
      ${imgTag}
      ${borrowButton}
    </div>
  `;
}

resultHtml += `
<script>
  document.querySelectorAll('.borrow-btn').forEach(button => {
    button.addEventListener('click', () => {
      const bookId = button.dataset.bookid;

      const getCookie = (name) => {
        const value = "; " + document.cookie;
        const parts = value.split("; " + name + "=");
        if (parts.length === 2) return parts.pop().split(";").shift();
      };

      const email = getCookie("email");

      if (!email) {
        alert("Please login first.");
        window.location.href = "/login";
        return;
      }

      const borrowUrl = "/bor?Id=" + bookId + "&email=" + email;
      window.location.href = borrowUrl;
    });
  });
</script>
`;

res.send(resultHtml);

  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});
app.get('/click', async (req, res) => {
  try {
    const id = req.query.Id;
    if (!id) return res.status(400).send('ID is required');

    const found = await book.findOne({ Id: id });
    if (!found) return res.status(404).send('Book not found');

    const imgTag = found.img?.data
      ? `<img src="data:${found.img.contentType};base64,${found.img.data.toString('base64')}" width="150"/>`
      : '';

    // Load HTML template
    let html = fs.readFileSync(path.join(__dirname, 'book.html'), 'utf8');

html = html.replace('{{Id}}', found.Id || 'N/A')
           .replace('{{bookname}}', found.bookname || 'N/A')
           .replace('{{author}}', found.author || 'Unknown')
           .replace('{{group}}', found.group || 'None')
           .replace('{{avai}}', found.avai ? 'Yes' : 'No')
           .replace('{{imgTag}}', imgTag || '');

    res.send(html);
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});
app.post('/Borrow', async (req, res) => {
  try {
    const { Id ,email} = req.body;

    if (!Id || !email) return res.status(400).send('Book Id is required');

    const found = await book.findOne({ Id: Id });
    if (!found) return res.status(404).send('Book not found');
    const n=found.avai?found.avai:false;
    if(!n) return res.status(404).send('Book not available');
    const result = await book.findOneAndUpdate(
      { Id: Id },                   
      { 
        borrow: email,        
        avai: false ,       
      },
      { new: true }                 
    );
    
    

    res.send('borrow successfully!');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



app.get("/download-excel", async (req, res) => {
  try {
    const books = await Book.find().lean();

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Books");

    worksheet.columns = [
      { header: "Title", key: "title", width: 30 },
      { header: "Author", key: "author", width: 25 },
      { header: "Category", key: "category", width: 20 },
      { header: "Year", key: "year", width: 10 }
    ];

    books.forEach(book => worksheet.addRow(book));

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=books.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).send("Error generating Excel file");
  }
});

app.listen(8000, ()=>{console.log("Server is listening")})