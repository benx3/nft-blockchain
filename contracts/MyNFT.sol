// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MyNFT
 * @dev NFT contract for minting custom NFTs with metadata stored on IPFS
 */
contract MyNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIds;

    // Events
    event NFTMinted(address indexed minter, uint256 indexed tokenId, string tokenURI);
    event NFTBurned(uint256 indexed tokenId);

    constructor() ERC721("MyNFT Collection", "MNFT") Ownable(msg.sender) {}

    /**
     * @dev Mint a new NFT with metadata URI
     * @param tokenURI IPFS URI pointing to the NFT metadata JSON
     * @return newTokenId The ID of the newly minted NFT
     */
    function mint(string memory tokenURI) public returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        _safeMint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        
        emit NFTMinted(msg.sender, newTokenId, tokenURI);
        
        return newTokenId;
    }

    /**
     * @dev Get the total number of NFTs minted
     * @return The total supply of NFTs
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIds;
    }

    /**
     * @dev Get all token IDs owned by an address
     * @param owner The address to query
     * @return An array of token IDs
     */
    function tokensOfOwner(address owner) public view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= _tokenIds && index < tokenCount; i++) {
            try this.ownerOf(i) returns (address tokenOwner) {
                if (tokenOwner == owner) {
                    tokenIds[index] = i;
                    index++;
                }
            } catch {
                // Token doesn't exist (burned), skip it
                continue;
            }
        }
        
        return tokenIds;
    }

    /**
     * @dev Burn an NFT (only token owner can burn)
     * @param tokenId The ID of the token to burn
     */
    function burn(uint256 tokenId) public {
        require(_ownerOf(tokenId) == msg.sender, "Not the token owner");
        _burn(tokenId);
        emit NFTBurned(tokenId);
    }
}
