const chaiHttp = require("chai-http");
const chai = require("chai");
const app = require("../index");
const expect = chai.expect;

chai.use(chaiHttp);

describe("API Tests", () => {
  it("Debe retornar un array de objetos formateados en /files/data", (done) => {
    chai
      .request(app)
      .get("/files/data")
      .end((err, res) => {
        expect(err).to.be.null;
        expect(res).to.have.status(200);
        expect(res.body).to.be.an("array");
        if (res.body.length > 0) {
          expect(res.body[0]).to.have.property("file");
          expect(res.body[0]).to.have.property("lines");
        }
        done();
      });
  });
});
